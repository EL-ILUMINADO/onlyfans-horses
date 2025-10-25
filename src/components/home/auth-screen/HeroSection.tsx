import Image from "next/image";
import { AuthButtons } from "./AuthButtons";

export const HeroSection = () => {
  return (
    <div className="flex h-screen w-full">
      {/* container 1 */}
      <div className="flex-1 flex overflow-hidden bg-[#00b0f0a6] relative justify-center items-center z-10 bg-noise">
        {/*  */}
        <img
          src="/of-logo.svg"
          alt="ONLYFANS LOGO"
          className="absolute -left-1/4 opacity-15 -bottom-52 lg:scale-150 xl:scale-105 scale-[2] pointer-events-none select-none"
        />
        {/*  */}
        <div className="flex flex-col gap-2 px-4 xl:ml-40 text-center md:text-start font-semibold">
          <Image
            src={"/onlyfans.png"}
            alt="Onlyfans logo"
            width={769}
            height={182}
            className="mt-20 w-[420px] z-0 pointer-events-none select-none"
          />
          {/* Hero text */}
          <h1 className="text-2xl md:text-3xl text-balance">
            Hey! It's{" "}
            <span className="bg-stone-800 px-2 font-bold text-white">
              EXACTLY
            </span>{" "}
            what it looks like.
          </h1>
          <p className="text-2xl md:text-3xl mb-32 leading-snug text-balance">
            Built for{" "}
            <span className="bg-red-500 font-bold px-2 text-white line-through decoration-red-500">
              FEMALES
            </span>{" "}
            Onlyfan Horses
          </p>
          {/* Authentication */}
          <AuthButtons />
        </div>
      </div>
      {/* container 2 */}
      <div className="flex-1 relative overflow-hidden justify-center items-center hidden md:flex">
        <Image
          src={"/horse-1.png"}
          alt="Image of an horse"
          fill
          className="object-cover opacity-90 pointer-events-none select-none h-full"
        />
      </div>
    </div>
  );
};
