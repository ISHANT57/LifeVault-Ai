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
        className="rounded bg-gray-800 px-3 py-2 disabled:opacity-50"
      >
        Mark sold
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => markStatus("disposed")}
        className="rounded bg-gray-800 px-3 py-2 disabled:opacity-50"
      >
        Mark disposed
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        className="rounded bg-red-900 px-3 py-2 text-red-300 disabled:opacity-50"
      >
        Delete
      </button>
    </div>
  );
}
