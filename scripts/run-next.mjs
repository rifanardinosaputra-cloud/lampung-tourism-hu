import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CURRENT_FILE = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(CURRENT_FILE), "..");

function getNodeMajor(execPath) {
  try {
    const out = execFileSync(
      execPath,
      ["-p", "process.versions.node.split('.')[0]"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    ).trim();
    return Number.parseInt(out, 10) || 0;
  } catch {
    return 0;
  }
}

function findNode22Executable() {
  const currentMajor = Number.parseInt(
    process.versions.node.split(".")[0],
    10
  );
  if (currentMajor >= 22) {
    return process.execPath;
  }

  const candidates = [];
  if (process.env.HERMES_NODE) {
    candidates.push(path.join(process.env.HERMES_NODE, "node.exe"));
    candidates.push(path.join(process.env.HERMES_NODE, "node"));
  }
  if (process.env.LOCALAPPDATA) {
    candidates.push(
      path.join(process.env.LOCALAPPDATA, "hermes", "node", "node.exe")
    );
  }
  if (process.env.USERPROFILE) {
    candidates.push(
      path.join(
        process.env.USERPROFILE,
        "AppData",
        "Local",
        "hermes",
        "node",
        "node.exe"
      )
    );
  }

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && getNodeMajor(candidate) >= 22) {
      return candidate;
    }
  }
  return null;
}

function canBind(port, host) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on("error", () => resolve(false));
    const opts = host ? { port, host } : { port };
    server.listen(opts, () => {
      server.close(() => resolve(true));
    });
  });
}

async function isPortAvailable(port) {
  const wildcardFree = await canBind(port);
  if (!wildcardFree) return false;
  return canBind(port, "127.0.0.1");
}

async function pickAvailablePort(preferredPort) {
  for (let p = preferredPort; p < preferredPort + 20; p++) {
    if (await isPortAvailable(p)) {
      return p;
    }
  }
  return preferredPort;
}

function openBrowser(url) {
  if (process.env.OPEN_BROWSER !== "1" || process.env.CI) return;
  if (process.platform === "win32") {
    const child = spawn("cmd.exe", ["/c", "start", "", url], {
      detached: true,
      stdio: "ignore",
    });
    child.unref();
  } else if (process.platform === "darwin") {
    const child = spawn("open", [url], { detached: true, stdio: "ignore" });
    child.unref();
  } else {
    const child = spawn("xdg-open", [url], { detached: true, stdio: "ignore" });
    child.unref();
  }
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0] || "dev";
  const restArgs = args.slice(1);

  const node22 = findNode22Executable();
  if (!node22) {
    console.error(
      `[ERROR] Node.js v22+ dibutuhkan untuk modul node:sqlite (terdeteksi v${process.versions.node}).`
    );
    process.exit(1);
  }

  // Re-exec under Node v22+ if currently running on an older Node version (e.g. system Node v20).
  if (path.resolve(node22) !== path.resolve(process.execPath)) {
    const nodeDir = path.dirname(node22);
    const env = {
      ...process.env,
      PATH: `${nodeDir}${path.delimiter}${process.env.PATH || ""}`,
    };
    const child = spawn(node22, [CURRENT_FILE, ...args], {
      cwd: ROOT,
      env,
      stdio: "inherit",
    });
    child.on("exit", (code) => process.exit(code ?? 1));
    return;
  }

  if (cmd === "test:api") {
    const testScript = path.join(ROOT, "tests", "api-smoke.mjs");
    const child = spawn(process.execPath, [testScript, ...restArgs], {
      cwd: ROOT,
      stdio: "inherit",
    });
    child.on("exit", (code) => process.exit(code ?? 1));
    return;
  }

  const nextBin = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
  if (!fs.existsSync(nextBin)) {
    console.error(
      "[ERROR] Dependensi Next.js belum terinstal. Jalankan 'npm install' terlebih dahulu."
    );
    process.exit(1);
  }

  const nextArgs = [nextBin, cmd, ...restArgs];
  let chosenUrl = null;

  if (cmd === "dev" || cmd === "start") {
    const hasExplicitPort =
      restArgs.includes("-p") || restArgs.includes("--port");
    if (!hasExplicitPort) {
      const preferred = Number.parseInt(process.env.PORT || "3000", 10) || 3000;
      const port = await pickAvailablePort(preferred);
      if (port !== preferred) {
        console.warn(
          `[INFO] Port ${preferred} sedang dipakai proses lain. Menggunakan port ${port} agar server baru berjalan normal.`
        );
      }
      nextArgs.push("-p", String(port));
      chosenUrl = `http://localhost:${port}`;
    }
  }

  const child = spawn(process.execPath, nextArgs, {
    cwd: ROOT,
    stdio: ["inherit", "pipe", "pipe"],
  });

  let opened = false;
  const handleOutput = (chunk, target) => {
    target.write(chunk);
    if (chosenUrl && !opened) {
      const text = chunk.toString("utf8");
      if (text.includes("Ready in")) {
        opened = true;
        console.log(`\n>> Link aplikasi siap dibuka: ${chosenUrl}\n`);
        openBrowser(chosenUrl);
      }
    }
  };

  child.stdout.on("data", (chunk) => handleOutput(chunk, process.stdout));
  child.stderr.on("data", (chunk) => handleOutput(chunk, process.stderr));
  child.on("exit", (code) => process.exit(code ?? 1));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
