"use client";

import { CldVideoPlayer } from "next-cloudinary";

export const TodaysHighlight = () => {
  return (
    <div className="w-full md:w-3/4 mx-auto">
      <CldVideoPlayer
        width={"960"}
        height={"540"}
        className="rounded-md"
        src="highlighted-vid_v5cqaa"
      />
    </div>
  );
};
