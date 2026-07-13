import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { markNotificationRead } from "@/lib/actions/notifications";

type NotificationRow = {
  id: string;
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
    .select("id, title, body, channel, read_at, created_at")
    .eq("store_id", membership.store_id)
    .order("created_at", { ascending: false })
    .limit(100);

  const notifications = (data ?? []) as NotificationRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <p className="mt-1 text-gray-400">
          Alerts about items approaching or past their expiry date.
        </p>
      </div>

      {notifications.length === 0 ? (
        <p className="text-gray-500">
          No notifications yet. The daily digest runs once a day and creates
          alerts for items crossing a reminder threshold.
        </p>
      ) : (
        <ul className="divide-y divide-gray-800 rounded border border-gray-800">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={`flex items-start justify-between gap-4 px-4 py-3 ${
                n.read_at ? "text-gray-500" : "text-gray-100"
              }`}
            >
              <div>
                <p className="text-sm font-medium">{n.title}</p>
                {n.body && <p className="text-sm text-gray-400">{n.body}</p>}
                <p className="mt-1 text-xs text-gray-600">
                  {new Date(n.created_at).toLocaleString()} · {n.channel}
                </p>
              </div>
              {!n.read_at && (
                <form action={markNotificationRead.bind(null, n.id)}>
                  <button
                    type="submit"
                    className="whitespace-nowrap rounded bg-gray-800 px-3 py-1 text-xs hover:bg-gray-700"
                  >
                    Mark read
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
