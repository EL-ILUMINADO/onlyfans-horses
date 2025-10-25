"use client";

import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CldUploadWidget, CloudinaryUploadWidgetInfo } from "next-cloudinary";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getUserProfileAction, updateUserProfileAction } from "./actions";
import { useToast } from "@/components/ui/use-toast";

export default function UpdateProfileForm() {
  const [mediaUrl, setMediaUrl] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileImage, setProfileImage] = useState("");

  const { toast } = useToast();

  const { data: UserProfile } = useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => await getUserProfileAction(),
  });

  const { mutate: updateProfile, isPending } = useMutation({
    mutationKey: ["updateProfile"],
    mutationFn: updateUserProfileAction,
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Profile updated successfully ✅",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong while updating profile ❌",
        variant: "destructive",
      });
    },
  });

  // preload values when user data arrives
  useEffect(() => {
    if (UserProfile) {
      setName(UserProfile.name || "");
      setEmail(UserProfile.email || "");
      setProfileImage(UserProfile.image || "/user-placeholder.png");
    }
  }, [UserProfile]);

  const handleUpdateProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateProfile({
      name,
      image: mediaUrl || profileImage,
    });
  };

  return (
    <div className="px-2 md:px-10 my-20">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Update Profile</CardTitle>
        </CardHeader>

        <CardContent>
          {/* ---------- Avatar ---------- */}
          <div className="flex justify-center mb-4">
            <Avatar className="w-20 h-20">
              <AvatarImage
                src={mediaUrl || profileImage}
                className="object-cover"
              />
              <AvatarFallback>
                {name ? name.charAt(0).toUpperCase() : "U"}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* ---------- Form ---------- */}
          <form onSubmit={handleUpdateProfile}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="my-2"
                />
              </div>

              <div>
                <Label>Email</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Input disabled value={email} className="my-2" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-sm">
                        For security reasons, your email cannot be changed. 🙃
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>

            {/* ---------- Upload ---------- */}
            <CldUploadWidget
              signatureEndpoint="/api/sign-image"
              onSuccess={(result, { widget }) => {
                const url = (result.info as CloudinaryUploadWidgetInfo)
                  .secure_url;
                setMediaUrl(url);
                widget.close();
              }}
            >
              {({ open }) => (
                <Button
                  onClick={() => open()}
                  variant="outline"
                  type="button"
                  className="w-full mt-4 mb-4"
                >
                  Change Image
                </Button>
              )}
            </CldUploadWidget>

            {/* ---------- Submit ---------- */}
            <Button className="w-full" type="submit" disabled={isPending}>
              {isPending ? "Updating..." : "Update"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
