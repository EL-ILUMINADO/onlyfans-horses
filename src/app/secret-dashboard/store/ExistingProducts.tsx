"use client";

import { ProductCard } from "@/components/ProductCard";
import ProductSkeleton from "@/components/skeletons/ProductSkeleton";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { getAllProductsAction } from "../actions";

export default function ExistingProducts() {
  const { data: products, isLoading } = useQuery({
    queryKey: ["getAllProducts"],
    queryFn: async () => await getAllProductsAction(),
  });

  return (
    <>
      <p className="text-3xl tracking-tighter my-5 font-medium text-center">
        Existing Products
      </p>

      {/* product list */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {products?.map((product) => (
          <ProductCard adminView key={product.id} product={product} />
        ))}
      </div>

      {!isLoading && products?.length === 0 && (
        <div className="flex flex-col items-center justify-center mt-10 p-6 bg-secondary rounded-lg shadow-md">
          <X className="h-16 w-16 text-red-600" />
          <p className="text-center text-xl text-red-600 font-semibold mt-4">
            No products found
          </p>
          <p className="text-center text-md text-gray-500 mt-2">
            Please add new products to see them here.
          </p>
        </div>
      )}

      {isLoading && (
        <div className="flex flex-wrap gap-10 justify-start">
          {[...Array(3)].map((_, index) => (
            <ProductSkeleton key={index} />
          ))}
        </div>
      )}
    </>
  );
}
