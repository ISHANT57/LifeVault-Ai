import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import {
  markNotificationRead,
  resolveItemFromNotification,
} from "@/lib/actions/notifications";

type NotificationRow = {
  id: string;
  item_id: string | null;
  title: string;
  body: string | null;
  channel: "in_app" | "email";
  read_at: string | null;
  created_at: string;
};

export default async function NotificationsPage() {
  const membership = await getCurrentStoreMembership();
  if (!membership) {
    redirect("/onboarding");
  }

  const supabase = createClient();
  const { data } = await supabase
    .from("notifications")
    .select("id, item_id, title, body, channel, read_at, created_at")
    .eq("store_id", membership.store_id)
    .order("created_at", { ascending: false })
    .limit(100);

  const notifications = (data ?? []) as NotificationRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
        <p className="mt-1 text-sm text-muted">
          Alerts about items approaching or past their expiry date.
        </p>
      </div>

      {notifications.length === 0 ? (
        <p className="text-sm text-muted">
          No notifications yet. The daily digest runs once a day and creates
          alerts for items crossing a reminder threshold.
        </p>
      ) : (
        <ul className="card divide-y divide-border">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={`flex items-start justify-between gap-4 px-4 py-3 ${
                n.read_at ? "text-muted" : "text-foreground"
              }`}
            >
              <div>
                <p className="text-sm font-medium">{n.title}</p>
                {n.body && <p className="text-sm text-muted">{n.body}</p>}
                <p className="mt-1 text-xs text-muted">
                  {new Date(n.created_at).toLocaleString()} · {n.channel}
                </p>
              </div>
              {!n.read_at && (
                <div className="flex shrink-0 flex-wrap justify-end gap-2">
                  {n.item_id && (
                    <>
                      <form
                        action={resolveItemFromNotification.bind(
                          null,
                          n.id,
                          n.item_id,
                          "sold",
                        )}
                      >
                        <button
                          type="submit"
                          className="badge whitespace-nowrap bg-emerald-500/15 px-3 py-1 text-emerald-400 transition-colors hover:bg-emerald-500/25"
                        >
                          Mark sold
                        </button>
                      </form>
                      <form
                        action={resolveItemFromNotification.bind(
                          null,
                          n.id,
                          n.item_id,
                          "disposed",
                        )}
                      >
                        <button
                          type="submit"
                          className="badge whitespace-nowrap bg-orange-500/15 px-3 py-1 text-orange-400 transition-colors hover:bg-orange-500/25"
                        >
                          Mark disposed
                        </button>
                      </form>
                    </>
                  )}
                  <form action={markNotificationRead.bind(null, n.id)}>
                    <button
                      type="submit"
                      className="badge whitespace-nowrap bg-surface-hover px-3 py-1 text-muted transition-colors hover:text-foreground"
                    >
                      Mark read
                    </button>
                  </form>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
