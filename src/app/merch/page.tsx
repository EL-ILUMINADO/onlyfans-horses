import { BaseLayout } from "@/components/BaseLayout";
import { UNderlineText } from "@/components/decorators/UnderlineText";
import { ProductCard } from "@/components/ProductCard";
import React from "react";
import prisma from "@/lib/prisma";

const page = async () => {
  const products = await prisma.product.findMany({
    where: {
      isArchived: false,
    },
  });
  return (
    <BaseLayout renderRightPanel={false}>
      <div className="px-3 md:px-10 my-10">
        <h1 className="text-3xl text-center my-5 font-bold tracking-tight">
          Our{" "}
          <UNderlineText className="decoration-wavy">Products</UNderlineText>{" "}
        </h1>

        {/* grid */}
        <div className="grid gap-5 grid-cols-1 md:grid-cols-2">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </BaseLayout>
  );
};

export default page;
