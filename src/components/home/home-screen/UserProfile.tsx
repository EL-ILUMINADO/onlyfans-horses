import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CoverImage } from "./CoverImage";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { getUserProfileAction } from "@/app/update-profile/actions";

export const UserProfile = async () => {
  const admin = await prisma.user.findUnique({
    where: {
      email: process.env.ADMIN_EMAIL,
    },
  });

  const currentUser = await getUserProfileAction();

  return (
    <div className="flex flex-col">
      <CoverImage adminName={admin?.name!} />
      {/*  */}
      <div className="flex flex-col p-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          {/* Avatar */}
          <Avatar className="w-20 h-20 border-2 -mt-10">
            <AvatarImage
              src={admin?.image || "/user-placeholder.png"}
              className="object-cover select-none"
            />
            <AvatarFallback>Lorenzo</AvatarFallback>
          </Avatar>

          <div className="flex">
            {/* if user is not subscribed */}
            {!currentUser?.isSubscribed && (
              <Button asChild className="rounded-full flex gap-10">
                <Link href={"/pricing"}>
                  <span className="uppercase font-semibold tracking-wide">
                    Subscribe
                  </span>
                </Link>
              </Button>
            )}

            {/* If user is subscribed */}
            {currentUser?.isSubscribed && (
              <Button className="rounded-full flex gap-10" variant={"outline"}>
                <span className="uppercase font-semibold tracking-wide">
                  Subscribed
                </span>
              </Button>
            )}
          </div>
        </div>

        {/*  */}
        <div className="flex flex-col mt-4">
          <p className="text-lg font-semibold">{admin?.name}</p>
          <p className="text-sm mt-2 md:text-md">
            Straight from the stable where horsepower meets playtime—galloping
            into your feed with neigh-flix and chill vibes, from hay to hey 😉,
            delivering stallion-and-mare-approved content only. 🐴🔥
          </p>
        </div>
      </div>

      {/* decorator */}
      <div aria-hidden="true" className="h-2 w-full bg-muted" />
    </div>
  );
};
