import { BaseLayout } from "@/components/BaseLayout";
import { UNderlineText } from "@/components/decorators/UnderlineText";
import { ProductCard } from "@/components/ProductCard";
import ProductCheckout from "./ProductCheckout";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";

const Page = async ({ params }: { params: Promise<{ id: string }> }) => {
  // ✅ Await the params first
  const { id } = await params;

  const products = await prisma.product.findMany({
    where: {
      isArchived: false,
      id: { not: id },
    },
  });

  const currentProduct = await prisma.product.findUnique({
    where: {
      id,
    },
  });

  if (!currentProduct || currentProduct.isArchived) {
    return notFound();
  }

  return (
    <BaseLayout renderRightPanel={false}>
      <div className="px-3 md:px-7 my-20">
        <ProductCheckout product={currentProduct} />

        <h1 className="text-3xl text-center mt-20 mb-10 font-bold tracking-tight">
          More products from{" "}
          <UNderlineText className="decoration-wavy underline-offset-8">
            OnlyHorse
          </UNderlineText>
        </h1>

        {/* suggested products */}
        <div className="grid gap-5 grid-cols-1 md:grid-cols-2">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </BaseLayout>
  );
};

export default Page;
