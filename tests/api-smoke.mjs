import assert from "node:assert/strict";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, opts);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-json
  }
  return { status: res.status, headers: res.headers, json, text };
}

async function run() {
  console.log("Running Lampung Tourism Hub API & RBAC smoke tests against", BASE);

  // 1. Public endpoints
  const destList = await req("/api/v1/destinations?limit=20");
  assert.equal(destList.status, 200);
  assert.ok(destList.json.items.length >= 9, "Expected seeded published destinations");
  assert.ok(
    destList.json.items.every((d) => d.publication_status === "published"),
    "Only published destinations must appear in public directory"
  );

  // 2. Special characters in search must not fail
  const specialSearch = await req("/api/v1/destinations?q=%27%22%3B--%25");
  assert.equal(specialSearch.status, 200);
  assert.equal(specialSearch.json.items.length, 0);

  // 3. Detail endpoint for published vs archived
  const detailOk = await req("/api/v1/destinations/pulau-pahawang");
  assert.equal(detailOk.status, 200);
  assert.equal(detailOk.json.destination.name, "Pulau Pahawang");

  const detailArchived = await req(
    "/api/v1/destinations/taman-nasional-bukit-barisan-selatan"
  );
  assert.equal(detailArchived.status, 404, "Archived destination must return 404 publicly");

  // 4. Categories, regions, and map endpoints
  const cats = await req("/api/v1/categories");
  assert.equal(cats.status, 200);
  assert.equal(cats.json.items.length, 9);

  const regs = await req("/api/v1/regions");
  assert.equal(regs.status, 200);
  assert.ok(regs.json.items.length >= 5);

  const mapRes = await req("/api/v1/map/destinations");
  assert.equal(mapRes.status, 200);
  assert.ok(
    mapRes.json.items.every(
      (d) => typeof d.latitude === "number" && typeof d.longitude === "number"
    )
  );

  // 5. Unauthenticated access to protected endpoints must fail with 401
  const unauthAdmin = await req("/api/v1/admin/submissions");
  assert.equal(unauthAdmin.status, 401);

  const unauthMgr = await req("/api/v1/manager/submissions");
  assert.equal(unauthMgr.status, 401);

  // 6. Login as Visitor -> must be 403 on manager/admin endpoints
  const visitorLogin = await req("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "budi.pengunjung@lampunghub.id",
      password: "Wisatawan2026!",
    }),
  });
  assert.equal(visitorLogin.status, 200);
  const visitorCookie = visitorLogin.headers.get("set-cookie").split(";")[0];

  const visitorToMgr = await req("/api/v1/manager/submissions", {
    headers: { cookie: visitorCookie },
  });
  assert.equal(visitorToMgr.status, 403);

  // 7. Login as Manager -> can view assigned & submit, cannot access unassigned or admin
  const mgrLogin = await req("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "raka.pengelola@lampunghub.id",
      password: "Pengelola2026!",
    }),
  });
  assert.equal(mgrLogin.status, 200);
  const mgrCookie = mgrLogin.headers.get("set-cookie").split(";")[0];

  const mgrToAdmin = await req("/api/v1/admin/submissions", {
    headers: { cookie: mgrCookie },
  });
  assert.equal(mgrToAdmin.status, 403);

  // Manager trying to update unassigned destination (dest-kiluan) -> 403
  const mgrUnassigned = await req("/api/v1/manager/submissions", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: mgrCookie },
    body: JSON.stringify({
      destination_id: "dest-kiluan",
      mode: "pending",
      payload: {
        name: "Teluk Kiluan",
        category_id: "cat-pantai",
        region_id: "reg-tanggamus",
        short_description: "Test",
        description: "Test description",
        address: "Tanggamus",
        source_name: "Test",
      },
    }),
  });
  assert.equal(mgrUnassigned.status, 403);

  // Manager invalid coordinate test -> 400
  const mgrBadCoords = await req("/api/v1/manager/submissions", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: mgrCookie },
    body: JSON.stringify({
      destination_id: "dest-pahawang",
      mode: "pending",
      payload: {
        name: "Pulau Pahawang",
        category_id: "cat-pulau",
        region_id: "reg-pesawaran",
        short_description: "Test",
        description: "Test description",
        address: "Pesawaran",
        latitude: 45.0,
        longitude: 105.2,
        source_name: "Test",
      },
    }),
  });
  assert.equal(mgrBadCoords.status, 400);

  // 8. Login as Admin -> view submissions, reject without note -> 400, audit log accessible
  const adminLogin = await req("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "sari.admin@lampunghub.id",
      password: "AdminLampung2026!",
    }),
  });
  assert.equal(adminLogin.status, 200);
  const adminCookie = adminLogin.headers.get("set-cookie").split(";")[0];

  const adminSubs = await req("/api/v1/admin/submissions", {
    headers: { cookie: adminCookie },
  });
  assert.equal(adminSubs.status, 200);
  assert.ok(adminSubs.json.items.length >= 3);

  const rejectNoNote = await req("/api/v1/admin/submissions/sub-004/reject", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: adminCookie },
    body: JSON.stringify({ review_note: "" }),
  });
  assert.equal(rejectNoNote.status, 400);

  const auditRes = await req("/api/v1/admin/audit-logs", {
    headers: { cookie: adminCookie },
  });
  assert.equal(auditRes.status, 200);
  assert.ok(auditRes.json.items.length >= 3);

  console.log("All API, RBAC, and Business Rule smoke tests passed!");
}

run().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
