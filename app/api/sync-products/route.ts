import { NextResponse } from "next/server";
import { stripe } from "@/libs/stripe";
import { supabaseAdmin, upsertPriceRecord, upsertProductRecord } from "@/libs/supabaseAdmin";

export async function GET() {
  try {
    // 1. Delete existing data
    const { error: pricesError } = await supabaseAdmin.from('prices').delete().neq('id', '0'); // Delete all
    if (pricesError) throw pricesError;

    const { error: productsError } = await supabaseAdmin.from('products').delete().neq('id', '0'); // Delete all
    if (productsError) throw productsError;

    // 2. Fetch from Stripe
    const products = await stripe.products.list({ active: true, limit: 100 });
    const prices = await stripe.prices.list({ active: true, limit: 100 });

    // 3. Upsert into Supabase
    for (const product of products.data) {
      await upsertProductRecord(product);
    }

    for (const price of prices.data) {
      await upsertPriceRecord(price);
    }

    return NextResponse.json({ message: "Sync complete" });
  } catch (error: any) {
    console.log(error);
    return new NextResponse("Sync failed: " + error.message, { status: 500 });
  }
}
