"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setItemStatus, deleteInventoryItem } from "@/lib/actions/items";

export function ItemActions({ itemId }: { itemId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function markStatus(status: "sold" | "disposed") {
    startTransition(async () => {
      await setItemStatus(itemId, status);
      router.push("/inventory");
    });
  }

  function handleDelete() {
    if (!confirm("Delete this item permanently?")) return;
    startTransition(async () => {
      await deleteInventoryItem(itemId);
    });
  }

  return (
    <div className="flex flex-wrap gap-2 text-sm">
      <button
        type="button"
        disabled={isPending}
        onClick={() => markStatus("sold")}
        className="btn-ghost"
      >
        Mark sold
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => markStatus("disposed")}
        className="btn-ghost"
      >
        Mark disposed
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50"
      >
        Delete
      </button>
    </div>
  );
}
