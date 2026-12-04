import crypto from "node:crypto";
import { getDb } from "./db";
import { isValidLampungCoordinate } from "./crypto";
import type {
  AuditLog,
  Category,
  Destination,
  DestinationMedia,
  DestinationSource,
  DestinationSubmission,
  Region,
} from "./types";

interface RawDestRow {
  id: string;
  region_id: string;
  region_name: string;
  category_id: string;
  category_name: string;
  category_slug: string;
  category_icon: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  ticket_price_min: number | null;
  ticket_price_max: number | null;
  opening_hours: string | null;
  facilities: string;
  contact_info: string | null;
  official_url: string | null;
  access_notes: string | null;
  verification_status: Destination["verification_status"];
  publication_status: Destination["publication_status"];
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
  primary_image: string | null;
}

function hydrateDestination(row: RawDestRow): Destination {
  return {
    ...row,
    opening_hours: row.opening_hours ? JSON.parse(row.opening_hours) : null,
    facilities: row.facilities ? JSON.parse(row.facilities) : [],
    contact_info: row.contact_info ? JSON.parse(row.contact_info) : null,
  };
}

export function isNeedsReviewByAge(lastVerifiedAt: string | null): boolean {
  if (!lastVerifiedAt) return true;
  const ageMs = Date.now() - new Date(lastVerifiedAt).getTime();
  const sixMonthsMs = 180 * 24 * 60 * 60 * 1000;
  return ageMs > sixMonthsMs;
}

export function listCategories(onlyActive = true): Category[] {
  const db = getDb();
  const sql = onlyActive
    ? `SELECT id, name, slug, description, icon, is_active FROM categories WHERE is_active = 1 ORDER BY name ASC`
    : `SELECT id, name, slug, description, icon, is_active FROM categories ORDER BY name ASC`;
  const rows = db.prepare(sql).all() as Array<
    Omit<Category, "is_active"> & { is_active: number }
  >;
  return rows.map((r) => ({ ...r, is_active: Boolean(r.is_active) }));
}

export function listRegions(): Region[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, name, region_type, province, created_at FROM regions ORDER BY name ASC`
    )
    .all() as unknown as Region[];
  return rows.map((r) => ({ ...r }));
}

export function listDestinations(params: {
  q?: string;
  category?: string;
  region?: string;
  sort?: "az" | "newest";
  page?: number;
  limit?: number;
  includeAllStatuses?: boolean;
  publicationStatus?: string;
}): { items: Destination[]; total: number; page: number; totalPages: number } {
  const db = getDb();
  const conditions: string[] = [];
  const args: (string | number)[] = [];

  if (!params.includeAllStatuses) {
    conditions.push(`d.publication_status = 'published'`);
  } else if (params.publicationStatus && params.publicationStatus !== "all") {
    conditions.push(`d.publication_status = ?`);
    args.push(params.publicationStatus);
  }

  if (params.q && params.q.trim()) {
    const term = `%${params.q.trim()}%`;
    conditions.push(
      `(d.name LIKE ? OR d.short_description LIKE ? OR d.address LIKE ? OR r.name LIKE ? OR c.name LIKE ?)`
    );
    args.push(term, term, term, term, term);
  }

  if (params.category && params.category !== "all") {
    conditions.push(`(c.slug = ? OR c.name = ? OR c.id = ?)`);
    args.push(params.category, params.category, params.category);
  }

  if (params.region && params.region !== "all") {
    conditions.push(`(r.name = ? OR r.id = ?)`);
    args.push(params.region, params.region);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countRow = db
    .prepare(
      `SELECT COUNT(*) as total
       FROM destinations d
       JOIN regions r ON d.region_id = r.id
       JOIN categories c ON d.category_id = c.id
       ${whereClause}`
    )
    .get(...args) as { total: number };

  const total = countRow.total;
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, Math.min(50, params.limit || 9));
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const offset = (page - 1) * limit;

  const orderBy =
    params.sort === "newest" ? `d.updated_at DESC, d.name ASC` : `d.name ASC`;

  const rows = db
    .prepare(
      `SELECT d.*, r.name as region_name, c.name as category_name, c.slug as category_slug, c.icon as category_icon,
        (SELECT media_url FROM destination_media dm WHERE dm.destination_id = d.id ORDER BY dm.is_primary DESC, dm.uploaded_at ASC LIMIT 1) as primary_image
       FROM destinations d
       JOIN regions r ON d.region_id = r.id
       JOIN categories c ON d.category_id = c.id
       ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`
    )
    .all(...args, limit, offset) as unknown as RawDestRow[];

  return {
    items: rows.map(hydrateDestination),
    total,
    page,
    totalPages,
  };
}

export function listMapDestinations(params: {
  q?: string;
  category?: string;
  region?: string;
}): Destination[] {
  const { items } = listDestinations({
    q: params.q,
    category: params.category,
    region: params.region,
    limit: 50,
  });
  return items.filter((d) => isValidLampungCoordinate(d.latitude, d.longitude));
}

export function getDestinationBySlug(
  slug: string,
  includeNonPublished = false
): Destination | null {
  const db = getDb();
  const statusClause = includeNonPublished
    ? ""
    : "AND d.publication_status = 'published'";
  const row = db
    .prepare(
      `SELECT d.*, r.name as region_name, c.name as category_name, c.slug as category_slug, c.icon as category_icon,
        (SELECT media_url FROM destination_media dm WHERE dm.destination_id = d.id ORDER BY dm.is_primary DESC, dm.uploaded_at ASC LIMIT 1) as primary_image
       FROM destinations d
       JOIN regions r ON d.region_id = r.id
       JOIN categories c ON d.category_id = c.id
       WHERE d.slug = ? ${statusClause}`
    )
    .get(slug) as unknown as RawDestRow | undefined;

  if (!row) return null;

  const dest = hydrateDestination(row);
  const mediaRows = db
    .prepare(
      `SELECT id, destination_id, media_url, media_type, caption, is_primary, uploaded_at
       FROM destination_media WHERE destination_id = ?
       ORDER BY is_primary DESC, uploaded_at ASC`
    )
    .all(dest.id) as unknown as Array<
    Omit<DestinationMedia, "is_primary"> & { is_primary: number }
  >;

  dest.media = mediaRows.map((m) => ({
    ...m,
    is_primary: Boolean(m.is_primary),
  }));

  const sourceRows = db
    .prepare(
      `SELECT id, destination_id, source_name, source_url, collected_at, verified_by, verified_at, notes
       FROM destination_sources WHERE destination_id = ?
       ORDER BY collected_at DESC`
    )
    .all(dest.id) as unknown as DestinationSource[];
  dest.sources = sourceRows.map((s) => ({ ...s }));

  return dest;
}

export function getRelatedDestinations(
  destinationId: string,
  regionId: string,
  categoryId: string
): Destination[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT d.*, r.name as region_name, c.name as category_name, c.slug as category_slug, c.icon as category_icon,
        (SELECT media_url FROM destination_media dm WHERE dm.destination_id = d.id ORDER BY dm.is_primary DESC, dm.uploaded_at ASC LIMIT 1) as primary_image
       FROM destinations d
       JOIN regions r ON d.region_id = r.id
       JOIN categories c ON d.category_id = c.id
       WHERE d.publication_status = 'published' AND d.id != ?
       ORDER BY (CASE WHEN d.region_id = ? THEN 0 ELSE 1 END), (CASE WHEN d.category_id = ? THEN 0 ELSE 1 END), d.name ASC
       LIMIT 3`
    )
    .all(destinationId, regionId, categoryId) as unknown as RawDestRow[];
  return rows.map(hydrateDestination);
}

export function getManagerAssignedDestinations(userId: string): Destination[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT d.*, r.name as region_name, c.name as category_name, c.slug as category_slug, c.icon as category_icon,
        (SELECT media_url FROM destination_media dm WHERE dm.destination_id = d.id ORDER BY dm.is_primary DESC, dm.uploaded_at ASC LIMIT 1) as primary_image
       FROM destinations d
       JOIN manager_destinations md ON md.destination_id = d.id
       JOIN regions r ON d.region_id = r.id
       JOIN categories c ON d.category_id = c.id
       WHERE md.user_id = ?
       ORDER BY d.name ASC`
    )
    .all(userId) as unknown as RawDestRow[];
  return rows.map(hydrateDestination);
}

export function listSubmissions(params: {
  submittedBy?: string;
  status?: string;
}): DestinationSubmission[] {
  const db = getDb();
  const conds: string[] = [];
  const args: string[] = [];
  if (params.submittedBy) {
    conds.push(`s.submitted_by = ?`);
    args.push(params.submittedBy);
  }
  if (params.status && params.status !== "all") {
    conds.push(`s.status = ?`);
    args.push(params.status);
  }
  const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT s.*, d.name as destination_name, u.full_name as submitter_name, r.full_name as reviewer_name
       FROM destination_submissions s
       LEFT JOIN destinations d ON s.destination_id = d.id
       JOIN users u ON s.submitted_by = u.id
       LEFT JOIN users r ON s.reviewed_by = r.id
       ${where}
       ORDER BY s.submitted_at DESC`
    )
    .all(...args) as Array<
    Omit<DestinationSubmission, "payload"> & { payload: string }
  >;

  return rows.map((row) => ({
    ...row,
    payload: JSON.parse(row.payload),
  }));
}

export function listAuditLogs(limit = 50): AuditLog[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT a.*, u.full_name as actor_name, u.role as actor_role
       FROM audit_logs a
       LEFT JOIN users u ON a.actor_id = u.id
       ORDER BY a.created_at DESC
       LIMIT ?`
    )
    .all(limit) as Array<
    Omit<AuditLog, "before_data" | "after_data"> & {
      before_data: string | null;
      after_data: string | null;
    }
  >;

  return rows.map((r) => ({
    ...r,
    before_data: r.before_data ? JSON.parse(r.before_data) : null,
    after_data: r.after_data ? JSON.parse(r.after_data) : null,
  }));
}

export function recordAuditLog(entry: {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  entityLabel?: string | null;
  beforeData?: Record<string, unknown> | null;
  afterData?: Record<string, unknown> | null;
}) {
  const db = getDb();
  db.prepare(
    `INSERT INTO audit_logs (id, actor_id, action, entity_type, entity_id, entity_label, before_data, after_data, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    entry.actorId,
    entry.action,
    entry.entityType,
    entry.entityId,
    entry.entityLabel || null,
    entry.beforeData ? JSON.stringify(entry.beforeData) : null,
    entry.afterData ? JSON.stringify(entry.afterData) : null,
    new Date().toISOString()
  );
}
