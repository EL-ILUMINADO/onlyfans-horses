// import { stripe } from "@/lib/stripe";
// import { headers } from "next/headers";
// import Stripe from "stripe";
// import prisma from "@/lib/prisma";
// import { NextResponse } from "next/server";

// import { Resend } from "resend";
// import WelcomeEmail from "@/emails/WelcomeEmail";
// import ReceiptEmail from "@/emails/ReceiptEmail";

// const resend = new Resend(process.env.RESEND_API_KEY);

// export const config = {
//   api: {
//     bodyParser: false,
//   },
// };

// const webhookSecret =
//   process.env.NODE_ENV === "development"
//     ? process.env.STRIPE_WEBHOOK_SECRET_DEV_KEY!
//     : process.env.STRIPE_WEBHOOK_SECRET_LIVE_KEY!;

// export async function POST(req: Request) {
//   console.log("🚀 WEBHOOK RECEIVED");
//   console.log("🔍 Request URL:", req.url);
//   console.log("🔍 Request method:", req.method);

//   const body = await req.text();
//   const hdrs = await headers();
//   const signature = hdrs.get("stripe-signature");

//   if (!signature) {
//     return new Response("Invalid signature", { status: 400 });
//   }

//   let event;

//   try {
//     event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
//   } catch (err: any) {
//     console.error("Webhook signature verification failed", err.message);
//     return new Response(`Webhook Error: ${err.message}`, { status: 400 });
//   }

//   const data = event.data;
//   const eventType = event.type;

//   try {
//     switch (eventType) {
//       // ✅ Checkout completed (subscriptions + one-time)
//       case "checkout.session.completed": {
//         const session = (await stripe.checkout.sessions.retrieve(
//           (data.object as Stripe.Checkout.Session).id,
//           {
//             expand: ["line_items", "customer_details"], // ✅ Removed "shipping_details"
//           }
//         )) as any;

//         const customerId = session.customer as string;
//         const customerDetails =
//           session.customer_details as Stripe.Checkout.Session.CustomerDetails;
//         const lineItems = session.line_items?.data || [];

//         if (!customerDetails.email) {
//           throw new Error("Customer email not found in session.");
//         }

//         const user = await prisma.user.findUnique({
//           where: { email: customerDetails.email },
//         });

//         if (!user) throw new Error("User not found");

//         // attach customerId if missing
//         if (!user.customerId) {
//           await prisma.user.update({
//             where: { id: user.id },
//             data: { customerId },
//           });
//         }

//         // iterate through items
//         for (const item of lineItems) {
//           const priceId = item.price?.id;
//           const isSubscription = item.price?.type === "recurring";

//           if (isSubscription) {
//             // --------- Subscription handling
//             let endDate = new Date();
//             if (priceId === process.env.STRIPE_YEARLY_PRICE_ID) {
//               endDate.setFullYear(endDate.getFullYear() + 1);
//             } else if (priceId === process.env.STRIPE_MONTHLY_PRICE_ID) {
//               endDate.setMonth(endDate.getMonth() + 1);
//             } else {
//               throw new Error("Invalid Price ID");
//             }

//             const subscription = await prisma.subscription.upsert({
//               where: { userId: user.id },
//               update: {
//                 planId: priceId,
//                 startDate: new Date(),
//                 endDate: endDate,
//                 price: item.amount_total || 0,
//               },
//               create: {
//                 userId: user.id,
//                 planId: priceId!,
//                 price: item.amount_total || 0,
//                 startDate: new Date(),
//                 endDate: endDate,
//               },
//             });

//             await prisma.user.update({
//               where: { id: user.id },
//               data: { isSubscribed: true },
//             });

//             // ✅ Send welcome email only in development
//             if (process.env.NODE_ENV === "development") {
//               try {
//                 console.log("📧 Sending welcome email...");
//                 const emailResult = await resend.emails.send({
//                   from: "OnlyHorse <onboarding@resend.dev>",
//                   to: user.email,
//                   subject: "Welcome to OnlyHorse",
//                   react: WelcomeEmail({
//                     userEmail: customerDetails.email,
//                     userName: user.name,
//                     subscriptionStartDate: subscription.startDate,
//                     subscriptionEndDate: subscription.endDate ?? new Date(),
//                   }),
//                 });

//                 if (emailResult.error) {
//                   console.error(
//                     "Failed to send welcome email:",
//                     emailResult.error
//                   );
//                 } else {
//                   console.log("✅ Welcome email sent:", emailResult.data?.id);
//                 }
//               } catch (emailError) {
//                 console.error("Error sending welcome email:", emailError);
//               }
//             } else {
//               console.log("⏭️ Skipping welcome email (production mode)");
//             }
//           } else {
//             // --------- One-time purchase (product)
//             console.log("🔵 ONE-TIME PAYMENT SECTION");
//             console.log("🔵 Session metadata:", session.metadata);

//             const { orderId, size } = session.metadata as {
//               orderId: string;
//               size: string;
//             };

//             console.log("🔵 orderId:", orderId);
//             console.log("🔵 size:", size);

//             const shippingAddress = session.shipping_details?.address;
//             console.log("🔵 Shipping address:", shippingAddress);

//             if (!orderId)
//               throw new Error("Missing orderId in session metadata");

//             const existingOrder = await prisma.order.findUnique({
//               where: { id: orderId },
//               include: { product: true },
//             });

//             if (!existingOrder) throw new Error(`Order ${orderId} not found`);

//             // ✅ Create shipping address record
//             const shippingAddressRecord = await prisma.shippingAddress.create({
//               data: {
//                 address: shippingAddress?.line1 ?? "",
//                 city: shippingAddress?.city ?? "",
//                 state: shippingAddress?.state ?? "",
//                 postalCode: shippingAddress?.postal_code ?? "",
//                 country: shippingAddress?.country ?? "",
//               },
//             });

//             console.log(
//               "✅ Shipping address created:",
//               shippingAddressRecord.id
//             );

//             // ✅ Update order
//             const updatedOrder = await prisma.order.update({
//               where: { id: orderId },
//               data: {
//                 isPaid: true,
//                 size,
//                 shippingAddressId: shippingAddressRecord.id,
//               },
//               include: {
//                 product: true,
//                 shippingAddress: true,
//               },
//             });

//             console.log("✅ Order updated successfully:", updatedOrder.id);

//             // ✅ Send order receipt only in development
//             if (process.env.NODE_ENV === "development") {
//               try {
//                 console.log("📧 Sending order confirmation email...");
//                 const emailResult = await resend.emails.send({
//                   from: "OnlyHorse <onboarding@resend.dev>",
//                   to: customerDetails.email,
//                   subject: "Order Confirmation - OnlyHorse",
//                   react: ReceiptEmail({
//                     orderDate: updatedOrder.orderDate,
//                     orderNumber: updatedOrder.id,
//                     productImage: updatedOrder.product.image,
//                     productName: updatedOrder.product.name,
//                     productSize: updatedOrder.size,
//                     shippingAddress: updatedOrder.shippingAddress!,
//                     userName: user.name,
//                   }),
//                 });

//                 if (emailResult.error) {
//                   console.error(
//                     "❌ Failed to send order confirmation email:",
//                     emailResult.error
//                   );
//                 } else {
//                   console.log(
//                     "✅ Order confirmation email sent:",
//                     emailResult.data?.id
//                   );
//                 }
//               } catch (emailError) {
//                 console.error(
//                   "❌ Error sending order confirmation email:",
//                   emailError
//                 );
//               }
//             } else {
//               console.log(
//                 "⏭️ Skipping order confirmation email (production mode)"
//               );
//             }
//           }
//         }
//         break;
//       }

//       // ✅ Handle subscription cancellation
//       case "customer.subscription.deleted": {
//         const subscription = data.object as Stripe.Subscription;
//         const customerId = subscription.customer as string;

//         const user = await prisma.user.findUnique({
//           where: { customerId },
//         });

//         if (user) {
//           await prisma.user.update({
//             where: { id: user.id },
//             data: { isSubscribed: false },
//           });
//         } else {
//           console.warn("User not found for subscription.deleted event.");
//         }

//         break;
//       }

//       default:
//         console.warn(`Unhandled event type: ${eventType}`);
//         break;
//     }
//   } catch (error) {
//     console.error("❌❌❌ WEBHOOK ERROR ❌❌❌");
//     console.error("Error:", error);
//     if (error instanceof Error) {
//       console.error("Message:", error.message);
//       console.error("Stack:", error.stack);
//     }
//     return NextResponse.json(
//       { error: "Webhook handler failed" },
//       { status: 500 }
//     );
//   }

//   return NextResponse.json({ received: true });
// }

import { stripe } from "@/lib/stripe";
import { headers } from "next/headers";
import Stripe from "stripe";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

import { Resend } from "resend";
import WelcomeEmail from "@/emails/WelcomeEmail";
import ReceiptEmail from "@/emails/ReceiptEmail";

const resend = new Resend(process.env.RESEND_API_KEY);

export const config = {
  api: {
    bodyParser: false,
  },
};

const webhookSecret =
  process.env.NODE_ENV === "development"
    ? process.env.STRIPE_WEBHOOK_SECRET_DEV_KEY!
    : process.env.STRIPE_WEBHOOK_SECRET_LIVE_KEY!;

export async function POST(req: Request) {
  console.log("🚀 WEBHOOK RECEIVED");
  console.log("🔍 Request URL:", req.url);
  console.log("🔍 Request method:", req.method);

  const body = await req.text();
  const hdrs = await headers();
  const signature = hdrs.get("stripe-signature");

  if (!signature) {
    return new Response("Invalid signature", { status: 400 });
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error("Webhook signature verification failed", err.message);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  const data = event.data;
  const eventType = event.type;

  try {
    switch (eventType) {
      // ✅ Checkout completed (subscriptions + one-time)
      case "checkout.session.completed": {
        const session = (await stripe.checkout.sessions.retrieve(
          (data.object as Stripe.Checkout.Session).id,
          {
            expand: ["line_items", "customer_details"], // ✅ Removed "shipping_details"
          }
        )) as any;

        const customerId = session.customer as string;
        const customerDetails =
          session.customer_details as Stripe.Checkout.Session.CustomerDetails;
        const lineItems = session.line_items?.data || [];

        if (!customerDetails.email) {
          throw new Error("Customer email not found in session.");
        }

        const user = await prisma.user.findUnique({
          where: { email: customerDetails.email },
        });

        if (!user) throw new Error("User not found");

        // attach customerId if missing
        if (!user.customerId) {
          await prisma.user.update({
            where: { id: user.id },
            data: { customerId },
          });
        }

        // iterate through items
        for (const item of lineItems) {
          const priceId = item.price?.id;
          const isSubscription = item.price?.type === "recurring";

          if (isSubscription) {
            // --------- Subscription handling
            let endDate = new Date();
            if (priceId === process.env.STRIPE_YEARLY_PRICE_ID) {
              endDate.setFullYear(endDate.getFullYear() + 1);
            } else if (priceId === process.env.STRIPE_MONTHLY_PRICE_ID) {
              endDate.setMonth(endDate.getMonth() + 1);
            } else {
              throw new Error("Invalid Price ID");
            }

            const subscription = await prisma.subscription.upsert({
              where: { userId: user.id },
              update: {
                planId: priceId,
                startDate: new Date(),
                endDate: endDate,
                price: item.amount_total || 0,
              },
              create: {
                userId: user.id,
                planId: priceId!,
                price: item.amount_total || 0,
                startDate: new Date(),
                endDate: endDate,
              },
            });

            await prisma.user.update({
              where: { id: user.id },
              data: { isSubscribed: true },
            });

            // ✅ Send welcome email only in development
            if (process.env.NODE_ENV?.toLowerCase() === "development") {
              try {
                console.log("📧 Sending welcome email...");
                const emailResult = await resend.emails.send({
                  from: "OnlyHorse <onboarding@resend.dev>",
                  to: user.email,
                  subject: "Welcome to OnlyHorse",
                  react: WelcomeEmail({
                    userEmail: customerDetails.email,
                    userName: user.name,
                    subscriptionStartDate: subscription.startDate,
                    subscriptionEndDate: subscription.endDate ?? new Date(),
                  }),
                });

                if (emailResult.error) {
                  console.error(
                    "Failed to send welcome email:",
                    emailResult.error
                  );
                } else {
                  console.log("✅ Welcome email sent:", emailResult.data?.id);
                }
              } catch (emailError) {
                console.error("Error sending welcome email:", emailError);
              }
            } else {
              console.log("⏭️ Skipping welcome email (production mode)");
            }
          } else {
            // --------- One-time purchase (product)
            console.log("🔵 ONE-TIME PAYMENT SECTION");
            console.log("🔵 Session metadata:", session.metadata);

            const { orderId, size } = session.metadata as {
              orderId: string;
              size: string;
            };

            console.log("🔵 orderId:", orderId);
            console.log("🔵 size:", size);

            const shippingAddress = session.shipping_details?.address;
            console.log("🔵 Shipping address:", shippingAddress);

            if (!orderId)
              throw new Error("Missing orderId in session metadata");

            const existingOrder = await prisma.order.findUnique({
              where: { id: orderId },
              include: { product: true },
            });

            if (!existingOrder) throw new Error(`Order ${orderId} not found`);

            // ✅ Create shipping address record
            const shippingAddressRecord = await prisma.shippingAddress.create({
              data: {
                address: shippingAddress?.line1 ?? "",
                city: shippingAddress?.city ?? "",
                state: shippingAddress?.state ?? "",
                postalCode: shippingAddress?.postal_code ?? "",
                country: shippingAddress?.country ?? "",
              },
            });

            console.log(
              "✅ Shipping address created:",
              shippingAddressRecord.id
            );

            // ✅ Update order
            const updatedOrder = await prisma.order.update({
              where: { id: orderId },
              data: {
                isPaid: true,
                size,
                shippingAddressId: shippingAddressRecord.id,
              },
              include: {
                product: true,
                shippingAddress: true,
              },
            });

            console.log("✅ Order updated successfully:", updatedOrder.id);

            // ✅ Send order receipt only in development
            if (process.env.NODE_ENV?.toLowerCase() === "development") {
              try {
                console.log("📧 Sending order confirmation email...");
                const emailResult = await resend.emails.send({
                  from: "OnlyHorse <onboarding@resend.dev>",
                  to: customerDetails.email,
                  subject: "Order Confirmation - OnlyHorse",
                  react: ReceiptEmail({
                    orderDate: updatedOrder.orderDate,
                    orderNumber: updatedOrder.id,
                    productImage: updatedOrder.product.image,
                    productName: updatedOrder.product.name,
                    productSize: updatedOrder.size,
                    shippingAddress: updatedOrder.shippingAddress!,
                    userName: user.name,
                  }),
                });

                if (emailResult.error) {
                  console.error(
                    "❌ Failed to send order confirmation email:",
                    emailResult.error
                  );
                } else {
                  console.log(
                    "✅ Order confirmation email sent:",
                    emailResult.data?.id
                  );
                }
              } catch (emailError) {
                console.error(
                  "❌ Error sending order confirmation email:",
                  emailError
                );
              }
            } else {
              console.log(
                "⏭️ Skipping order confirmation email (production mode)"
              );
            }
          }
        }
        break;
      }

      // ✅ Handle subscription cancellation
      case "customer.subscription.deleted": {
        const subscription = data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const user = await prisma.user.findUnique({
          where: { customerId },
        });

        if (user) {
          await prisma.user.update({
            where: { id: user.id },
            data: { isSubscribed: false },
          });
        } else {
          console.warn("User not found for subscription.deleted event.");
        }

        break;
      }

      default:
        console.warn(`Unhandled event type: ${eventType}`);
        break;
    }
  } catch (error) {
    console.error("❌❌❌ WEBHOOK ERROR ❌❌❌");
    console.error("Error:", error);
    if (error instanceof Error) {
      console.error("Message:", error.message);
      console.error("Stack:", error.stack);
    }
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true });
}
