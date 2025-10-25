import { UNderlineText } from "@/components/decorators/UnderlineText";
import { HeroSection } from "./HeroSection";
import { TodaysHighlight } from "./TodaysHighlight";
import { RotatedText } from "@/components/decorators/RotatedText";
import { MasonryGrid } from "./MasonryGrid";
import { Features } from "./Features";
import { Testimonials } from "./Testimonials";
import PricingPage from "@/components/Pricing";
import { Team } from "./Team";

export const AuthScreen = () => {
  return (
    <div className="flex flex-col">
      <HeroSection />

      <div className="mb-20 mt-12">
        <div className="max-w-6xl mx-auto px-4">
          <p className="text-3xl md:text-5xl tracking-tight mt-4 mb-8 font-semibold text-center">
            Today's{" "}
            <UNderlineText className="underline-offset-8 md:underline-offset-[14px] decoration-wavy">
              Highlight
            </UNderlineText>
            <span className="text-2xl md:text-4xl ml-1">👇</span>
          </p>

          {/* Highlighted post */}
          <div className="flex flex-col gap-10 mt-10">
            <TodaysHighlight />

            {/* Masonry Grid Section */}
            <div className="mt-24">
              <p className="text-2xl md:text-5xl text-center tracking-tighter font-bold">
                Meet the <RotatedText>Stars</RotatedText> of Our Farm
              </p>

              {/* Masonry grid */}
              <MasonryGrid />
            </div>

            {/* features */}
            <Features />

            {/* testimonials */}
            <Testimonials />

            {/* Pricing */}
            <PricingPage />

            {/* Meet the team */}
            <Team />
          </div>
        </div>
      </div>
    </div>
  );
};
