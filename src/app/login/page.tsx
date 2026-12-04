"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { SafeImage } from "@/components/SafeImage";

const SIDE_IMG = "/images/hiu.jpg";

type AuthTab = "login" | "register" | "forgot" | "reset";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<AuthTab>("login");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Register state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPw, setRegPw] = useState("");
  const [regError, setRegError] = useState<string | null>(null);

  // Forgot & Reset state
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotMsg, setForgotMsg] = useState<string | null>(null);
  const [demoResetToken, setDemoResetToken] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState("");
  const [resetPw1, setResetPw1] = useState("");
  const [resetPw2, setResetPw2] = useState("");
  const [resetMsg, setResetMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    if (!email.includes("@") || password.length < 6) {
      setLoginError(
        "Format email tidak valid atau kata sandi kurang dari 6 karakter."
      );
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Gagal masuk ke portal.");
        return;
      }
      const role = data.user?.role;
      if (role === "admin") {
        router.push("/admin");
      } else if (role === "manager") {
        router.push("/pengelola");
      } else {
        router.push("/direktori");
      }
      router.refresh();
    } catch {
      setLoginError("Koneksi ke server terputus. Silakan coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  async function submitRegister(e: React.FormEvent) {
    e.preventDefault();
    setRegError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: regName,
          email: regEmail,
          password: regPw,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRegError(data.error || "Gagal mendaftarkan akun.");
        return;
      }
      router.push("/direktori");
      router.refresh();
    } catch {
      setRegError("Koneksi terputus saat pendaftaran.");
    } finally {
      setBusy(false);
    }
  }

  async function submitForgot(e: React.FormEvent) {
    e.preventDefault();
    setForgotMsg(null);
    setDemoResetToken(null);
    setBusy(true);
    try {
      const res = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      setForgotMsg(data.message || data.error);
      if (data.demo_reset_token) {
        setDemoResetToken(data.demo_reset_token);
        setResetToken(data.demo_reset_token);
      }
    } finally {
      setBusy(false);
    }
  }

  async function submitReset(e: React.FormEvent) {
    e.preventDefault();
    setResetMsg(null);
    if (resetPw1.length < 8) {
      setResetMsg({
        ok: false,
        text: "Kata sandi baru minimal harus 8 karakter.",
      });
      return;
    }
    if (resetPw1 !== resetPw2) {
      setResetMsg({ ok: false, text: "Konfirmasi kata sandi tidak cocok." });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/v1/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetToken, new_password: resetPw1 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResetMsg({ ok: false, text: data.error });
        return;
      }
      setResetMsg({ ok: true, text: data.message });
    } finally {
      setBusy(false);
    }
  }

  function fillDemo(demoEmail: string, demoPw: string) {
    setTab("login");
    setEmail(demoEmail);
    setPassword(demoPw);
    setLoginError(null);
  }

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* LEFT EDITORIAL PANEL */}
      <section className="hidden lg:flex lg:col-span-5 bg-primary text-on-primary relative overflow-hidden p-12 flex-col justify-between">
        <SafeImage
          src={SIDE_IMG}
          alt="Pesisir Lampung"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative z-10 flex items-center gap-3">
          <BrandLogo />
          <span className="font-headline text-title-lg">
            Lampung Tourism Hub
          </span>
        </div>

        <div className="relative z-10 flex flex-col gap-4 max-w-md">
          <span className="inline-flex w-max px-2.5 py-1 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-md uppercase">
            PORTAL INTERNAL
          </span>
          <h1 className="font-headline text-headline-lg text-on-primary">
            Kelola Data Destinasi Wisata Secara Terverifikasi
          </h1>
          <p className="font-body text-body-md text-surface-container">
            Portal ini diperuntukkan bagi pengelola destinasi terdaftar dan
            administrator platform. Pengunjung publik dapat menjelajahi seluruh
            direktori wisata tanpa perlu masuk.
          </p>
        </div>

        <div className="relative z-10 pt-6 border-t border-on-primary/15">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-body text-label-lg text-lime-accent hover:underline"
          >
            <span
              className="material-symbols-outlined text-body-lg"
              aria-hidden="true"
            >
              arrow_back
            </span>
            <span>Kembali ke Beranda Publik</span>
          </Link>
        </div>
      </section>

      {/* RIGHT AUTHENTICATION CARD */}
      <section className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 bg-surface">
        <div className="w-full max-w-md flex flex-col gap-5">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-8 flex flex-col gap-6">
            <div className="flex lg:hidden items-center justify-between gap-2 pb-4 border-b border-outline-variant">
              <span className="font-headline text-title-lg text-on-surface">
                Lampung Tourism Hub
              </span>
              <Link href="/" className="font-body text-body-sm text-primary">
                Beranda →
              </Link>
            </div>

            {/* Tabs */}
            <div
              className="grid grid-cols-4 gap-1 p-1 rounded bg-surface border border-outline-variant"
              role="tablist"
            >
              {(
                [
                  { id: "login", label: "Masuk" },
                  { id: "register", label: "Daftar" },
                  { id: "forgot", label: "Lupa Sandi" },
                  { id: "reset", label: "Atur Ulang" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className={`py-2 px-2 rounded-sm font-body text-body-sm font-medium transition-colors duration-state-change ${
                    tab === item.id
                      ? "bg-primary text-on-primary"
                      : "text-on-surface-variant hover:bg-surface-container"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* LOGIN FORM */}
            {tab === "login" && (
              <form
                onSubmit={submitLogin}
                className="flex flex-col gap-5"
                noValidate
              >
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Masuk ke Portal
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    Gunakan akun pengelola destinasi, administrator, atau
                    wisatawan terdaftar.
                  </p>
                </div>

                {loginError && (
                  <div
                    className="rounded bg-error-container text-on-error-container px-4 py-3 text-body-sm flex items-start gap-2"
                    role="alert"
                  >
                    <span
                      className="material-symbols-outlined text-body-lg shrink-0"
                      aria-hidden="true"
                    >
                      error
                    </span>
                    <span>{loginError}</span>
                  </div>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-on-surface">
                    Alamat Email
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="raka.pengelola@lampunghub.id"
                    required
                    className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-on-surface">
                    Kata Sandi
                  </span>
                  <div className="relative flex items-center">
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      required
                      className="w-full pl-3.5 pr-11 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((p) => !p)}
                      aria-label="Tampilkan kata sandi"
                      className="absolute right-3 text-on-surface-variant hover:text-on-surface"
                    >
                      <span
                        className="material-symbols-outlined text-body-lg"
                        aria-hidden="true"
                      >
                        {showPw ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </label>

                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="rounded border-outline-variant text-primary focus:ring-primary"
                    />
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Ingat sesi saya
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setTab("forgot")}
                    className="font-body text-body-sm text-primary hover:text-tertiary font-medium"
                  >
                    Lupa kata sandi?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 px-5 rounded bg-primary text-on-primary hover:bg-primary-container disabled:opacity-60 font-body text-label-lg transition-colors duration-state-change"
                >
                  {busy ? "Memproses..." : "Masuk ke Portal"}
                </button>
              </form>
            )}

            {/* REGISTER VISITOR FORM */}
            {tab === "register" && (
              <form
                onSubmit={submitRegister}
                className="flex flex-col gap-4"
                noValidate
              >
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Daftar Akun Wisatawan
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    Akun pengelola destinasi diterbitkan oleh administrator
                    platform.
                  </p>
                </div>

                {regError && (
                  <div
                    className="rounded bg-error-container text-on-error-container px-4 py-3 text-body-sm"
                    role="alert"
                  >
                    {regError}
                  </div>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-on-surface">
                    Nama Lengkap
                  </span>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    required
                    className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-on-surface">
                    Alamat Email
                  </span>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="email@contoh.id"
                    required
                    className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-on-surface">
                    Kata Sandi (Min. 8 karakter)
                  </span>
                  <input
                    type="password"
                    value={regPw}
                    onChange={(e) => setRegPw(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    required
                    className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md"
                  />
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 px-5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-label-lg"
                >
                  {busy ? "Mendaftarkan..." : "Buat Akun Wisatawan"}
                </button>
              </form>
            )}

            {/* FORGOT PASSWORD */}
            {tab === "forgot" && (
              <form
                onSubmit={submitForgot}
                className="flex flex-col gap-5"
                noValidate
              >
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Lupa Kata Sandi
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    Masukkan email terdaftar untuk mendapatkan token pengaturan
                    ulang kata sandi.
                  </p>
                </div>

                {forgotMsg && (
                  <div
                    className="rounded bg-success-container text-on-success-container px-4 py-3 text-body-sm flex flex-col gap-2"
                    role="status"
                  >
                    <span>{forgotMsg}</span>
                    {demoResetToken && (
                      <div className="font-label text-label-sm break-all bg-surface-container-lowest p-2 rounded text-on-surface">
                        Token Demo: {demoResetToken}
                      </div>
                    )}
                  </div>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-on-surface">
                    Alamat Email Terdaftar
                  </span>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="raka.pengelola@lampunghub.id"
                    required
                    className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
                  />
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 px-5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-label-lg"
                >
                  Kirim Tautan Pemulihan
                </button>
              </form>
            )}

            {/* RESET PASSWORD */}
            {tab === "reset" && (
              <form
                onSubmit={submitReset}
                className="flex flex-col gap-4"
                noValidate
              >
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Atur Ulang Kata Sandi
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    Masukkan token pemulihan dan buat kata sandi baru minimal 8
                    karakter.
                  </p>
                </div>

                {resetMsg && (
                  <div
                    className={`rounded px-4 py-3 text-body-sm ${
                      resetMsg.ok
                        ? "bg-success-container text-on-success-container"
                        : "bg-error-container text-on-error-container"
                    }`}
                    role="alert"
                  >
                    {resetMsg.text}
                  </div>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-on-surface">
                    Token Pemulihan
                  </span>
                  <input
                    type="text"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Tempel token dari Lupa Sandi"
                    className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant font-label text-body-sm"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-on-surface">
                    Kata Sandi Baru
                  </span>
                  <input
                    type="password"
                    value={resetPw1}
                    onChange={(e) => setResetPw1(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-on-surface">
                    Konfirmasi Kata Sandi Baru
                  </span>
                  <input
                    type="password"
                    value={resetPw2}
                    onChange={(e) => setResetPw2(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md"
                  />
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 px-5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-label-lg"
                >
                  Simpan Kata Sandi Baru
                </button>
              </form>
            )}
          </div>

          {/* Demo Accounts Quick Helper */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-tertiary uppercase">
                AKUN DEMO UJI COBA (KLIK UNTUK ISI OTOMATIS)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() =>
                  fillDemo("sari.admin@lampunghub.id", "AdminLampung2026!")
                }
                className="p-2.5 rounded border border-outline-variant bg-surface hover:border-primary text-left transition-colors"
              >
                <p className="font-label text-label-sm text-primary uppercase">
                  Admin
                </p>
                <p className="font-body text-body-sm text-on-surface font-medium truncate">
                  Sari Dewi
                </p>
              </button>
              <button
                type="button"
                onClick={() =>
                  fillDemo("raka.pengelola@lampunghub.id", "Pengelola2026!")
                }
                className="p-2.5 rounded border border-outline-variant bg-surface hover:border-primary text-left transition-colors"
              >
                <p className="font-label text-label-sm text-tertiary uppercase">
                  Pengelola
                </p>
                <p className="font-body text-body-sm text-on-surface font-medium truncate">
                  Raka Pratama
                </p>
              </button>
              <button
                type="button"
                onClick={() =>
                  fillDemo("budi.pengunjung@lampunghub.id", "Wisatawan2026!")
                }
                className="p-2.5 rounded border border-outline-variant bg-surface hover:border-primary text-left transition-colors"
              >
                <p className="font-label text-label-sm text-on-surface-variant uppercase">
                  Wisatawan
                </p>
                <p className="font-body text-body-sm text-on-surface font-medium truncate">
                  Budi Santoso
                </p>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
