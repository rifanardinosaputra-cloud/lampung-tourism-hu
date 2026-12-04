"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatUpdatedDate } from "./DestinationCard";
import type { Destination, UserRole, UserStatus } from "@/lib/types";

interface UserWithAssignments {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  assigned_destinations: Array<{
    destination_id: string;
    destination_name: string;
  }>;
}

export function AdminUsersClient({
  initialUsers,
  allDestinations,
}: {
  initialUsers: UserWithAssignments[];
  allDestinations: Destination[];
}) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPw, setNewPw] = useState("");
  const [newRole, setNewRole] = useState<UserRole>("manager");

  // Edit / assign modal
  const [editing, setEditing] = useState<UserWithAssignments | null>(null);
  const [editRole, setEditRole] = useState<UserRole>("manager");
  const [editStatus, setEditStatus] = useState<UserStatus>("active");
  const [editDestIds, setEditDestIds] = useState<string[]>([]);

  function openEdit(u: UserWithAssignments) {
    setEditing(u);
    setEditRole(u.role);
    setEditStatus(u.status);
    setEditDestIds(u.assigned_destinations.map((a) => a.destination_id));
  }

  function toggleDest(destId: string) {
    setEditDestIds((prev) =>
      prev.includes(destId)
        ? prev.filter((id) => id !== destId)
        : [...prev, destId]
    );
  }

  async function refreshUsers() {
    const res = await fetch("/api/v1/admin/users");
    if (res.ok) {
      const data = await res.json();
      setUsers(data.items);
    }
    router.refresh();
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/v1/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: newName,
        email: newEmail,
        password: newPw,
        role: newRole,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ ok: false, text: data.error });
      return;
    }
    setCreateOpen(false);
    setNewName("");
    setNewEmail("");
    setNewPw("");
    setFeedback({ ok: true, text: `Pengguna ${data.full_name} dibuat.` });
    await refreshUsers();
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setFeedback(null);
    const res = await fetch("/api/v1/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: editing.id,
        role: editRole,
        status: editStatus,
        destination_ids: editDestIds,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ ok: false, text: data.error });
      return;
    }
    setEditing(null);
    setFeedback({ ok: true, text: "Peran dan penugasan pengguna diperbarui." });
    await refreshUsers();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-body-sm font-medium"
        >
          <span className="material-symbols-outlined text-body-md">
            person_add
          </span>
          <span>Tambah Pengguna</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded px-4 py-3 text-body-sm ${
            feedback.ok
              ? "bg-success-container text-on-success-container"
              : "bg-error-container text-on-error-container"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="border-b border-outline-variant bg-surface text-on-surface-variant font-label text-label-sm uppercase">
              <th className="py-3.5 px-4">Nama</th>
              <th className="py-3.5 px-4">Email</th>
              <th className="py-3.5 px-4">Peran</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Destinasi Ditugaskan</th>
              <th className="py-3.5 px-4">Dibuat</th>
              <th className="py-3.5 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant text-body-sm">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-surface/60">
                <td className="py-3.5 px-4 font-medium text-on-surface">
                  {u.full_name}
                </td>
                <td className="py-3.5 px-4 text-on-surface-variant">
                  {u.email}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-sm font-label text-label-sm uppercase ${
                      u.role === "admin"
                        ? "bg-primary text-lime-accent"
                        : u.role === "manager"
                          ? "bg-lime-accent text-on-lime-accent"
                          : "bg-surface-container text-on-surface-variant"
                    }`}
                  >
                    {u.role === "admin"
                      ? "Admin"
                      : u.role === "manager"
                        ? "Pengelola"
                        : "Pengunjung"}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-sm font-label text-label-sm uppercase ${
                      u.status === "active"
                        ? "bg-success-container text-on-success-container"
                        : "bg-error-container text-on-error-container"
                    }`}
                  >
                    {u.status === "active" ? "Aktif" : "Ditangguhkan"}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-on-surface-variant">
                  {u.role === "admin"
                    ? "Semua destinasi"
                    : u.assigned_destinations.length > 0
                      ? u.assigned_destinations
                          .map((a) => a.destination_name)
                          .join(", ")
                      : "—"}
                </td>
                <td className="py-3.5 px-4 text-on-surface-variant">
                  {formatUpdatedDate(u.created_at)}
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => openEdit(u)}
                    className="text-primary hover:underline font-medium"
                  >
                    {u.role === "manager" ? "Atur Tugas" : "Kelola"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-primary/60 flex items-center justify-center p-4">
          <form
            onSubmit={createUser}
            className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4"
          >
            <h2 className="font-headline text-headline-md text-on-surface">
              Tambah Pengguna Baru
            </h2>
            <label className="flex flex-col gap-1">
              <span className="font-body text-body-sm font-medium">
                Nama Lengkap *
              </span>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-body-sm font-medium">
                Email *
              </span>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-body-sm font-medium">
                Kata Sandi (Min. 8 karakter) *
              </span>
              <input
                type="password"
                required
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-body-sm font-medium">Peran</span>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
              >
                <option value="manager">Pengelola Destinasi</option>
                <option value="admin">Administrator</option>
                <option value="visitor">Pengunjung</option>
              </select>
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded border border-outline-variant text-body-sm"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded bg-primary text-on-primary text-body-sm font-medium"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit & Assign Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-primary/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveEdit}
            className="w-full max-w-lg bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="font-headline text-headline-md text-on-surface">
              Kelola: {editing.full_name}
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-body text-body-sm font-medium">
                  Peran
                </span>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as UserRole)}
                  className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
                >
                  <option value="admin">Administrator</option>
                  <option value="manager">Pengelola</option>
                  <option value="visitor">Pengunjung</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-body text-body-sm font-medium">
                  Status Akun
                </span>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as UserStatus)}
                  className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
                >
                  <option value="active">Aktif</option>
                  <option value="suspended">Ditangguhkan</option>
                </select>
              </label>
            </div>

            {editRole === "manager" && (
              <div className="flex flex-col gap-2">
                <span className="font-body text-body-sm font-medium">
                  Penugasan Destinasi
                </span>
                <div className="max-h-52 overflow-y-auto border border-outline-variant rounded p-3 flex flex-col gap-2 bg-surface">
                  {allDestinations.map((d) => (
                    <label
                      key={d.id}
                      className="flex items-center gap-2.5 text-body-sm cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={editDestIds.includes(d.id)}
                        onChange={() => toggleDest(d.id)}
                        className="rounded border-outline-variant text-primary"
                      />
                      <span>
                        {d.name}{" "}
                        <span className="text-on-surface-variant">
                          ({d.region_name})
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded border border-outline-variant text-body-sm"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded bg-primary text-on-primary text-body-sm font-medium"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
