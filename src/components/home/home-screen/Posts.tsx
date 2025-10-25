"use client";

import { UNderlineText } from "@/components/decorators/UnderlineText";
import { Post } from "./Post";
import { PostSkeleton } from "@/components/skeletons/PostSkeleton";
import { User } from "@prisma/client";
import { useQuery } from "@tanstack/react-query";
import { getPostsAction } from "./actions";

export const Posts = ({
  isSubscribed,
  admin,
}: {
  isSubscribed: boolean;
  admin: User;
}) => {
  const { data: posts, isLoading } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => await getPostsAction(),
  });

  return (
    <div>
      {/* loading state */}

      {!isLoading &&
        posts?.map((post) => (
          <Post
            key={post.id}
            post={post}
            admin={admin}
            isSubscribed={isSubscribed}
          />
        ))}

      {isLoading && (
        <div className="mt-10 px-3 flex flex-col gap-10">
          {[...Array(3)].map((_, i) => (
            <PostSkeleton key={i} />
          ))}
        </div>
      )}

      {!isLoading && posts?.length === 0 && (
        <div className="mt-10 px-3">
          <div className="flex flex-col items-center space-y-3 w-full md:w-3/4 mx-auto">
            <p className="text-xl font-semibold">
              No Posts <UNderlineText>Yet</UNderlineText>{" "}
            </p>
            <p className="text-center">
              Stay tuned for more posts from{" "}
              <span className="text-primary font-semibold text-xl">
                OnlyHorse.
              </span>{" "}
              You can subscribe to access exclusive contents when it's
              published.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
