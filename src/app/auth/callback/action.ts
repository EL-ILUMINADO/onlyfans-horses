"use server";

import prisma from "@/lib/prisma";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";

export async function checkAuthStatus() {
  try {
    const { getUser } = getKindeServerSession();
    const user = await getUser();

    console.log("🧑 Kinde user:", user);

    if (!user) {
      console.warn("⚠️ No user found in session");
      return { success: false };
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!existingUser) {
      console.log("🆕 Creating new user:", user.id);
      await prisma.user.create({
        data: {
          id: user.id,
          email: user.email ?? "",
          name: `${user.given_name ?? ""} ${user.family_name ?? ""}`.trim(),
          image: user.picture ?? null,
        },
      });
    }

    return { success: true };
  } catch (error) {
    console.error("❌ checkAuthStatus failed:", error);
    return { success: false, error: (error as Error).message };
  }
}
