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
    const paystackSecret = Deno.env.get("PAYSTACK_SECRET_KEY");

    const supabase = createClient(supabaseUrl, serviceKey);

    const body = await req.json();
    const { reference, orderId } = body;

    if (!reference) {
      return new Response(JSON.stringify({ error: "reference is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!paystackSecret) {
      return new Response(JSON.stringify({ error: "Paystack secret key not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const verifyResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${paystackSecret}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!verifyResponse.ok) {
      return new Response(JSON.stringify({ error: "Failed to verify payment with Paystack" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const verifyData = await verifyResponse.json();
    const transaction = verifyData.data;

    if (transaction.status !== "success") {
      const status = transaction.status || "failed";
      if (orderId) {
        await supabase
          .from("orders")
          .update({ payment_status: "failed", status: "cancelled" })
          .eq("id", orderId);
      }
      return new Response(JSON.stringify({ error: `Payment ${status}`, status }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const amountInKobo = transaction.amount;
    const amountInNaira = amountInKobo / 100;
    const paidCurrency = transaction.currency;

    if (orderId) {
      const { data: orderData } = await supabase
        .from("orders")
        .select("total, order_number")
        .eq("id", orderId)
        .single();

      if (orderData) {
        const orderTotalKobo = Math.round(Number(orderData.total) * 100);
        const amountMatches = amountInKobo === orderTotalKobo;
        const currencyMatches = paidCurrency === "NGN";

        if (amountMatches && currencyMatches) {
          await supabase
            .from("orders")
            .update({
              payment_status: "paid",
              status: "confirmed",
              payment_reference: reference,
              paid_at: new Date().toISOString(),
            })
            .eq("id", orderId);

          return new Response(JSON.stringify({
            success: true,
            message: "Payment verified and order confirmed",
            order_number: orderData.order_number,
            amount: amountInNaira,
            currency: paidCurrency,
          }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        } else {
          await supabase
            .from("orders")
            .update({ payment_status: "failed", status: "cancelled" })
            .eq("id", orderId);

          return new Response(JSON.stringify({
            error: "Amount or currency mismatch",
            expected_amount: orderTotalKobo,
            received_amount: amountInKobo,
            expected_currency: "NGN",
            received_currency: paidCurrency,
          }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }
    }

    return new Response(JSON.stringify({
      success: true,
      message: "Payment verified",
      amount: amountInNaira,
      currency: paidCurrency,
      reference,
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
