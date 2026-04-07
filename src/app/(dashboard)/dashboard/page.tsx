import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const isAdmin = profile?.role === "admin";

  // Fetch recent stats
  const ordersQuery = supabase
    .from("commissary_orders")
    .select("id, status, created_at", { count: "exact" });

  if (!isAdmin) ordersQuery.eq("user_id", user.id);

  const { data: orders, count: orderCount } = await ordersQuery
    .order("created_at", { ascending: false })
    .limit(5);

  const filesQuery = supabase
    .from("files")
    .select("id", { count: "exact" });

  if (!isAdmin) filesQuery.eq("user_id", user.id);

  const { count: fileCount } = await filesQuery;

  const reviewsQuery = supabase
    .from("google_reviews")
    .select("id", { count: "exact" });

  if (!isAdmin) reviewsQuery.eq("user_id", user.id);

  const { count: reviewCount } = await reviewsQuery;

  const pendingOrders =
    orders?.filter((o) => o.status === "pending").length ?? 0;

  const stats = [
    {
      label: "Total Orders",
      value: orderCount ?? 0,
      href: "/orders",
      color: "bg-blue-50 text-blue-700",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      label: "Pending Orders",
      value: pendingOrders,
      href: "/orders",
      color: "bg-yellow-50 text-yellow-700",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: "Files Uploaded",
      value: fileCount ?? 0,
      href: "/files",
      color: "bg-purple-50 text-purple-700",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
        </svg>
      ),
    },
    {
      label: "Reviews Submitted",
      value: reviewCount ?? 0,
      href: "/reviews",
      color: "bg-green-50 text-green-700",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
      ),
    },
  ];

  const quickActions = [
    {
      label: "Place Commissary Order",
      description: "Submit a new supply request",
      href: "/orders/new",
      color: "border-blue-200 hover:border-blue-400 hover:bg-blue-50",
    },
    {
      label: "Submit Google Review",
      description: "Log a new customer review",
      href: "/reviews",
      color: "border-green-200 hover:border-green-400 hover:bg-green-50",
    },
    {
      label: "Upload a File",
      description: "Add PDFs, spreadsheets, or docs",
      href: "/files/upload",
      color: "border-purple-200 hover:border-purple-400 hover:bg-purple-50",
    },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${profile?.full_name?.split(" ")[0] ?? "there"}`}
        description={
          profile
            ? `${profile.location} · ${profile.role === "admin" ? "Administrator" : "Manager"}`
            : undefined
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow"
          >
            <div className={`inline-flex p-2 rounded-lg mb-3 ${stat.color}`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={`bg-white rounded-xl border-2 p-5 transition-all ${action.color}`}
            >
              <p className="font-semibold text-gray-800">{action.label}</p>
              <p className="text-sm text-gray-500 mt-1">{action.description}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Orders */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
            Recent Orders
          </h2>
          <Link
            href="/orders"
            className="text-sm text-red-600 hover:text-red-700 font-medium"
          >
            View all →
          </Link>
        </div>

        {!orders || orders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <p className="text-gray-500 text-sm">No orders yet.</p>
            <Link
              href="/orders/new"
              className="inline-block mt-3 text-sm text-red-600 font-medium hover:underline"
            >
              Place your first order →
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between px-5 py-3.5"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(order.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                    order.status === "pending"
                      ? "bg-yellow-100 text-yellow-800"
                      : order.status === "fulfilled"
                      ? "bg-green-100 text-green-800"
                      : order.status === "confirmed"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {order.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
