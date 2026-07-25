import { createClient } from "npm:@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing auth header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile) {
      return new Response(JSON.stringify({ error: "Profile not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isAdmin = profile.role === "admin";

    if (isAdmin) {
      const [productsResult, ordersResult, usersResult, revenueResult] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id, total, status, payment_status"),
        supabase.from("profiles").select("id, role, created_at"),
        supabase.from("orders").select("total").eq("payment_status", "paid"),
      ]);

      const totalProducts = productsResult.count || 0;
      const totalOrders = ordersResult.data?.length || 0;
      const totalUsers = usersResult.data?.length || 0;
      const totalRevenue = (revenueResult.data || []).reduce(
        (sum: number, o: { total: number }) => sum + Number(o.total),
        0,
      );

      const pendingOrders = (ordersResult.data || []).filter(
        (o: { status: string }) => o.status === "pending",
      ).length;

      const recentOrders = await supabase
        .from("orders")
        .select("id, order_number, total, status, payment_status, created_at, profiles!inner(full_name)")
        .order("created_at", { ascending: false })
        .limit(5);

      return new Response(JSON.stringify({
        isAdmin: true,
        stats: {
          totalProducts,
          totalOrders,
          totalUsers,
          totalRevenue,
          pendingOrders,
        },
        recentOrders: recentOrders.data || [],
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const [ordersResult, wishlistResult, addressesResult] = await Promise.all([
      supabase.from("orders").select("id, order_number, total, status, payment_status, created_at").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("wishlist").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("addresses").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    ]);

    const totalSpent = (ordersResult.data || [])
      .filter((o: { payment_status: string }) => o.payment_status === "paid")
      .reduce((sum: number, o: { total: number }) => sum + Number(o.total), 0);

    return new Response(JSON.stringify({
      isAdmin: false,
      stats: {
        totalOrders: ordersResult.data?.length || 0,
        totalSpent,
        wishlistCount: wishlistResult.count || 0,
        addressCount: addressesResult.count || 0,
      },
      recentOrders: ordersResult.data?.slice(0, 5) || [],
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
