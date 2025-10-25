"use client";

import { UNderlineText } from "@/components/decorators/UnderlineText";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useMutation } from "@tanstack/react-query";
import { TriangleAlert, Variable } from "lucide-react";
import {
  CldUploadWidget,
  CldVideoPlayer,
  CloudinaryUploadWidgetInfo,
} from "next-cloudinary";
import Image from "next/image";
import React from "react";
import { createPostAction } from "../actions";
import { useToast } from "@/components/ui/use-toast";

export default function ContentTab() {
  const [text, setText] = React.useState("");
  const [mediaType, setMediaType] = React.useState<"image" | "video">("video");
  const [isPublic, setIsPublic] = React.useState<boolean>(false);
  const [mediaUrl, setMediaUrl] = React.useState<string>("");

  const { toast } = useToast();

  const { mutate: createPost, isPending } = useMutation({
    mutationKey: ["createPost"],
    mutationFn: async () =>
      createPostAction({ text, isPublic, mediaUrl, mediaType }),
    onSuccess: () => {
      toast({
        title: "Post Created",
        description: "Your post has been created successfully.",
      });
      setText("");
      setMediaType("video");
      setMediaUrl("");
      setIsPublic(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <>
      <p className="text-3xl my-5 font-bold text-center uppercase">
        <UNderlineText className="decoration-wavy">Share</UNderlineText> Post
      </p>

      {/* form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          createPost();
        }}
      >
        <Card className="w-full max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl">New Post</CardTitle>
            <CardDescription>
              Share your exclusive content with your audience. Select only one
              video/image at a time.
            </CardDescription>
          </CardHeader>

          {/* card content */}
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                placeholder="Share today's exclusive"
                required
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            {/* media type */}
            <Label className="block mt-8 mb-2">Media Type</Label>

            {/* Radio group */}
            <RadioGroup
              defaultValue="video"
              value={mediaType}
              onValueChange={(value: "image" | "video") => setMediaType(value)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="video" id="video" />
                <Label htmlFor="video">Video</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="image" id="image" />
                <Label htmlFor="image">Image</Label>
              </div>
            </RadioGroup>

            {/* Upload image button from cloudinary */}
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
                  >
                    Upload Media
                  </Button>
                );
              }}
            </CldUploadWidget>

            {/* media preview for image */}
            {mediaUrl && mediaType === "image" && (
              <div className="flex justify-center relative w-full h-96">
                <Image
                  src={mediaUrl}
                  fill
                  alt="Uploaded image preview"
                  className="object-contain rounded-md"
                />
              </div>
            )}

            {/* media preview for video */}
            {mediaUrl && mediaType === "video" && (
              <div className="w-full mx-auto">
                <CldVideoPlayer
                  id={`video-${mediaUrl.replace(/[^a-zA-Z0-9]/g, "")}`} // unique id
                  controls
                  loop
                  muted
                  autoPlay
                  width={960}
                  height={540}
                  className="rounded-md"
                  src={mediaUrl}
                />
              </div>
            )}

            {/* set public or keep as private */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="public"
                checked={isPublic}
                onCheckedChange={(e) => setIsPublic(e as boolean)}
              />
              <Label
                htmlFor="public"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Mark as Public
              </Label>
            </div>

            {/* alert */}
            <Alert variant={"default"} className="text-yellow-400">
              <TriangleAlert className="h-4 w-4 !text-yellow-400" />
              <AlertTitle>Warning</AlertTitle>
              <AlertDescription>
                Public posts will be visible to all users, including those who
                do not have access to your exclusive content. Make sure to only
                mark posts as public if you intend to share them with a wider
                audience.
              </AlertDescription>
            </Alert>
          </CardContent>

          <CardFooter>
            <Button className="w-full" type="submit" disabled={isPending}>
              {isPending ? "Creating Post...." : "Create Post"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </>
  );
}
