"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { changeRole, removeMember } from "@/lib/actions/team";

export function TeamMemberActions({
  storeId,
  memberUserId,
  role,
}: {
  storeId: string;
  memberUserId: string;
  role: "owner" | "staff";
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function handleRoleToggle() {
    setError(null);
    const nextRole = role === "owner" ? "staff" : "owner";
    startTransition(async () => {
      try {
        await changeRole(storeId, memberUserId, nextRole);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to change role");
      }
    });
  }

  function handleRemove() {
    if (!confirm("Remove this team member?")) return;
    setError(null);
    startTransition(async () => {
      try {
        await removeMember(storeId, memberUserId);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to remove member");
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      {error && <span className="w-full text-red-400">{error}</span>}
      <button
        type="button"
        disabled={isPending}
        onClick={handleRoleToggle}
        className="rounded bg-gray-800 px-2 py-1 hover:bg-gray-700 disabled:opacity-50"
      >
        Make {role === "owner" ? "staff" : "owner"}
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={handleRemove}
        className="rounded bg-red-900 px-2 py-1 text-red-300 hover:bg-red-800 disabled:opacity-50"
      >
        Remove
      </button>
    </div>
  );
}
