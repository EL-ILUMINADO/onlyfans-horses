// lib/prisma.ts
import { PrismaClient } from "@prisma/client";

// Extend the global object to include a PrismaClient instance in development
declare global {
  var prisma: PrismaClient | undefined;
}

let prisma: PrismaClient;

if (process.env.NODE_ENV === "production") {
  // In production, simply create a new instance
  prisma = new PrismaClient();
} else {
  // In development, store the instance on the global object to prevent multiple instantiations
  if (!global.prisma) {
    global.prisma = new PrismaClient();
  }
  prisma = global.prisma;
}

export default prisma;
