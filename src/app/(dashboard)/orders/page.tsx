import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import type { CommissaryOrder } from "@/lib/types";

export default async function OrdersPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, location, full_name")
    .eq("id", user.id)
    .single();

  const isAdmin = profile?.role === "admin";

  const query = supabase
    .from("commissary_orders")
    .select(
      `
      id,
      user_id,
      location,
      items,
      status,
      notes,
      created_at,
      updated_at,
      profiles ( full_name, location )
    `
    )
    .order("created_at", { ascending: false });

  if (!isAdmin) {
    query.eq("user_id", user.id);
  }

  const { data: orders, error } = await query;

  return (
    <div>
      <PageHeader
        title="Commissary Orders"
        description={isAdmin ? "All orders across locations" : "Your submitted orders"}
        action={
          <Link
            href="/orders/new"
            className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
          >
            + New Order
          </Link>
        }
      />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">
          Failed to load orders: {error.message}
        </div>
      )}

      {!orders || orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="Place your first commissary order to get started."
          action={
            <Link
              href="/orders/new"
              className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition"
            >
              Place First Order
            </Link>
          }
          icon={
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Order ID
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Location
                </th>
                {isAdmin && (
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Submitted By
                  </th>
                )}
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Items
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Status
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(orders as CommissaryOrder[]).map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs text-gray-600">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="px-5 py-3.5 text-gray-700">{order.location}</td>
                  {isAdmin && (
                    <td className="px-5 py-3.5 text-gray-600">
                      {order.profiles?.full_name ?? "—"}
                    </td>
                  )}
                  <td className="px-5 py-3.5 text-gray-600">
                    {Array.isArray(order.items) ? order.items.length : 0} item
                    {Array.isArray(order.items) && order.items.length !== 1
                      ? "s"
                      : ""}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-5 py-3.5 text-gray-500 text-xs">
                    {new Date(order.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
