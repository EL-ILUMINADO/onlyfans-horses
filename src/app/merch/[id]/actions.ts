// "use server";

// import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
// import prisma from "@/lib/prisma";
// import { stripe } from "@/lib/stripe";

// export async function createCheckoutSessionAction({
//   productId,
//   size,
// }: {
//   productId: string;
//   size: string;
// }) {
//   const { getUser } = getKindeServerSession();
//   const user = await getUser();

//   if (!user) {
//     throw new Error("Unauthorized - You must be logged in to purchase merch");
//   }

//   const product = await prisma.product.findUnique({
//     where: { id: productId },
//   });

//   if (!product) throw new Error("Product not found");

//   const order = await prisma.order.create({
//     data: {
//       userId: user.id,
//       productId: product.id,
//       price: product.price,
//       size,
//     },
//   });

//   const customer = await stripe.customers.create({
//     email: user.email!,
//   });

//   const session = await stripe.checkout.sessions.create({
//     payment_method_types: ["card"],
//     line_items: [
//       {
//         price_data: {
//           currency: "usd",
//           product_data: {
//             name: product.name,
//             images: [product.image],
//           },
//           unit_amount: product.price,
//         },
//         quantity: 1,
//       },
//     ],
//     metadata: {
//       orderId: order.id,
//       size,
//     },
//     mode: "payment",
//     success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/purchase-success?orderId=${order.id}`,
//     cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/merch/${product.id}`,
//     shipping_address_collection: {
//       allowed_countries: ["US"],
//     },
//     customer: customer.id,
//     expires_at: Math.floor(Date.now() / 1000) + 60 * 30,
//   });

//   return { url: session.url };
// }

// chat

"use server";

import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import prisma from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

export async function createCheckoutSessionAction({
  productId,
  size,
}: {
  productId: string;
  size: string;
}) {
  const { getUser } = getKindeServerSession();
  const user = await getUser();

  if (!user) {
    throw new Error("Unauthorized - You must be logged in to purchase merch");
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) throw new Error("Product not found");

  // 1️⃣ Create order placeholder before payment
  const order = await prisma.order.create({
    data: {
      userId: user.id,
      productId: product.id,
      price: product.price,
      size,
      isPaid: false, // set true after webhook
    },
  });

  // 2️⃣ Ensure Stripe customer exists
  let customer = await stripe.customers.list({ email: user.email! });
  let customerId = customer.data[0]?.id;

  if (!customerId) {
    const created = await stripe.customers.create({ email: user.email! });
    customerId = created.id;
  }

  // 3️⃣ Create checkout session
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: product.name,
            images: [product.image],
          },
          unit_amount: product.price,
        },
        quantity: 1,
      },
    ],
    metadata: {
      orderId: order.id,
      userId: user.id,
      size,
    },
    success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/purchase-success?orderId=${order.id}`,
    cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/merch/${product.id}`,
    shipping_address_collection: {
      allowed_countries: ["US", "GB", "NG"], // add others as needed
    },
    customer: customerId,
    expires_at: Math.floor(Date.now() / 1000) + 60 * 30,
  });

  return { url: session.url };
}
