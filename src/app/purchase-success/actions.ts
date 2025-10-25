"use server";

import prisma from "@/lib/prisma";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";

export async function checkProductPaidStatusAction(orderId: string) {
  const { getUser } = getKindeServerSession();
  const user = await getUser();

  if (!user) throw new Error("Unauthorized. You must be logged in");

  const order = await prisma.order.findUnique({
    where: {
      id: orderId,
      userId: user.id, // Ensure order belongs to this user
    },
    include: {
      product: true,
      shippingAddress: true,
    },
  });

  console.log("🔍 Order fetched:", order?.id);
  console.log("🔍 isPaid:", order?.isPaid);
  console.log("🔍 shippingAddressId:", order?.shippingAddressId);
  console.log("🔍 shippingAddress:", order?.shippingAddress);

  if (!order) return false;

  return order;
}
