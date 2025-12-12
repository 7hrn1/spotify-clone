import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types_db";
import { Price, Product } from "@/types";
import  { stripe } from "./stripe";
import { toDateTime } from "./helpers";

export const supabaseAdmin = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.SUPABASE_SERVICE_ROLE_KEY || '',
);

const upsertProductRecord = async (product: Stripe.Product) => {
    const productData: Product = {
        id: product.id,
        active: product.active,
        name: product.name,
        description: product.description ?? undefined,
        image: product.images?.[0] ?? null,
        metadata: product.metadata,
    }

    const {error} = await supabaseAdmin
    .from('products')
    .upsert([productData]);

    if(error){
        throw error;
    }

    console.log("Product record upserted successfully", productData);
}

const upsertPriceRecord = async (price: Stripe.Price) => {
    const priceData: Price = {
        id: price.id,
        product_id: typeof price.product === 'string' ? price.product : '',
        active: price.active,
        currency: price.currency,
        description: price.nickname ?? undefined,
        type: price.type,
        unit_amount: price.unit_amount ?? undefined,
        interval: price.recurring?.interval,
        interval_count: price.recurring?.interval_count,
        trial_period_days: price.recurring?.trial_period_days,
        metadata: price.metadata,
    }

    const {error} = await supabaseAdmin
    .from('prices')
    .upsert([priceData]);

    if(error){
        throw error;
    }

    console.log("Price record upserted successfully", priceData);
}

const createOrRetrieveCustomer = async ({
   email,
   uuid,
}: {
    email:string,
    uuid: string,
}) => {
    console.log(`createOrRetrieveCustomer: uuid=${uuid}, email=${email}`);

    const {data, error} = await supabaseAdmin
    .from('customers')
    .select('stripe_customer_id')
    .eq('id', uuid)
    .single();

    if(error || !data?.stripe_customer_id) {
        const customerData : {metadata: {supabaseUUID: string}, email?: string} = {
            metadata: {
                supabaseUUID: uuid,
            },
        }

        if(email){
            customerData.email = email;
        }

        const customer = await stripe.customers.create(customerData);

        const {error: supabaseError} = await supabaseAdmin
        .from('customers')
        .upsert([{id: uuid, stripe_customer_id: customer.id}]);

        if(supabaseError){
            throw supabaseError;
        }

        console.log("Customer record created successfully", customer);
        return customer.id;
    }

    return data.stripe_customer_id;
}

const copyBillingDetailsToCustomer = async (
    uuid: string,
    payment_method: Stripe.PaymentMethod,
) => {
    const customer = payment_method.customer as string;
    const {name, phone, address} = payment_method.billing_details;

    if(!name || !phone || !address) return;

    await stripe.customers.update(
        customer,
        // @ts-ignore
        {name, phone, address}
    )
    const {error} = await supabaseAdmin
    .from('users')
    .update({
        billing_address: {...address},
        payment_method: {...payment_method[payment_method.type]},
    })
    .eq('id', uuid);

    if(error){
        throw error;
    }
}

const manageSubscriptionStatusChange = async (
    subscriptionId: string,
    customerId: string,
    createAction = false,
) => {
    console.log(`manageSubscriptionStatusChange: subscriptionId=${subscriptionId}, customerId=${customerId}, createAction=${createAction}`);
    const {data: customerData, error:noCustomerError} = await supabaseAdmin
    .from('customers')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single();

    if(noCustomerError){
        console.error("Error fetching customer:", noCustomerError);
        throw noCustomerError;
    }

    const {id: uuid} = customerData;

    const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
        expand: ["default_payment_method"],
    });

    console.log("Subscription object:", JSON.stringify(subscription, null, 2));

    const toDateTime = (secs: number | null | undefined) => {
        var t = new Date('1970-01-01T00:30:00Z'); // Epoch
        if (typeof secs === 'number') {
             t.setSeconds(secs);
        } else {
             return null;
        }
        return t.toISOString();
    };

    // In Stripe API 2025-11-17.clover, current_period_start/end are on the subscription item, not the subscription itself
    const subscriptionItem = subscription.items.data[0];

    const subscriptionData: Database["public"]["Tables"]["subscriptions"]["Insert"] = {
        id: subscription.id,
        user_id: uuid,
        // @ts-ignore
        status: subscription.status,
        metadata: subscription.metadata,
        price_id: subscriptionItem.price.id,
        // @ts-ignore
        quantity: subscription.quantity,
        cancel_at_period_end: subscription.cancel_at_period_end,
        cancel_at: subscription.cancel_at ? toDateTime(subscription.cancel_at) : null,
        canceled_at: subscription.canceled_at ? toDateTime(subscription.canceled_at) : null,
        // @ts-ignore
        current_period_start: toDateTime(subscriptionItem.current_period_start)!,
        // @ts-ignore
        current_period_end: toDateTime(subscriptionItem.current_period_end)!,
        created: toDateTime(subscription.created)!,
        ended_at: subscription.ended_at ? toDateTime(subscription.ended_at) : null,
        trial_end: subscription.trial_end ? toDateTime(subscription.trial_end) : null,
        trial_start: subscription.trial_start ? toDateTime(subscription.trial_start) : null,
    }

    console.log("Upserting subscription data:", subscriptionData);

    const {error} = await supabaseAdmin
    .from('subscriptions')
    .upsert([subscriptionData]);

    if(error){
        console.error("Error upserting subscription:", error);
        throw error;
    }

    console.log(`Subscription inserted/updated: [${subscription.id} for ${uuid}]`);

    if(createAction && subscription.default_payment_method && uuid){
        await copyBillingDetailsToCustomer(uuid, subscription.default_payment_method as Stripe.PaymentMethod);
    }

};

export {
    createOrRetrieveCustomer,
    copyBillingDetailsToCustomer,
    manageSubscriptionStatusChange,
    upsertProductRecord,
    upsertPriceRecord,
}