"use client";

import { RotatedText } from "@/components/decorators/RotatedText";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CldUploadWidget, CloudinaryUploadWidgetInfo } from "next-cloudinary";
import Image from "next/image";
import React from "react";
import { addNewProductToStoreAction } from "../actions";
import { useToast } from "@/components/ui/use-toast";

export default function AddNewProductForm() {
  const [name, setName] = React.useState("");
  const [price, setPrice] = React.useState("");
  const [mediaUrl, setMediaUrl] = React.useState<string>("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { mutate: createProduct, isPending } = useMutation({
    mutationKey: ["createProduct"],
    mutationFn: async () =>
      await addNewProductToStoreAction({ name, image: mediaUrl, price }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["getAllProducts"] });
      toast({
        title: "Product Added",
        description: "Product added successfully",
      });

      setName("");
      setPrice("");
      setMediaUrl("");
    },
  });

  return (
    <>
      <p className="text-3xl tracking-tighter my-5 font-medium text-center">
        Add <RotatedText>New</RotatedText> Product
      </p>

      {/* form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          createProduct();
        }}
      >
        <Card className="w-full max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl">New Merch</CardTitle>
            <CardDescription>
              Add a new product to your store. Select only one image.
            </CardDescription>
          </CardHeader>

          {/* card content */}
          <CardContent className="grid gap-4">
            <div className="grid gap-3">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Onlyhorses special"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {/* price */}
            <div className="grid gap-3">
              <Label htmlFor="price">Price ($)</Label>
              <Input
                id="price"
                type="number"
                placeholder="14.99"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>

            {/* upload widget from cloudinary */}
            <CldUploadWidget
              signatureEndpoint="/api/sign-image"
              onSuccess={(result, { widget }) => {
                setMediaUrl(
                  (result.info as CloudinaryUploadWidgetInfo).secure_url
                );
                widget.close();
              }}
            >
              {({ open }) => {
                return (
                  <Button
                    onClick={() => open()}
                    variant={"outline"}
                    type="button"
                    className="mt-8"
                  >
                    Upload Media
                  </Button>
                );
              }}
            </CldUploadWidget>

            {/* media preview for image */}
            {mediaUrl && (
              <div className="flex justify-center relative w-full h-96">
                <Image
                  src={mediaUrl}
                  fill
                  alt="Uploaded product image preview"
                  className="object-contain rounded-md"
                />
              </div>
            )}
          </CardContent>

          {/* card footer */}
          <CardFooter>
            <Button className="w-full" type="submit" disabled={isPending}>
              {isPending ? "Adding Product" : "Add Product"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </>
  );
}
