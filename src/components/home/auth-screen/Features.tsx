import { UNderlineText } from "@/components/decorators/UnderlineText";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface FeatureProps {
  title: string;
  description: string;
  image: string;
}

const features: FeatureProps[] = [
  {
    title: "Expert Horse Care Tips",
    description:
      "Learn the best practices for keeping your horses healthy and happy. From nutrition advice to grooming.",
    image: "/gifs/gif1.gif",
  },
  {
    title: "Riding Techniques",
    description:
      "Enhance your riding skills with our detailed tutorials. Whether you're into dressage, jumping, or just casual riding, find techniques in seconds.",
    image: "/gifs/gif2.gif",
  },
  {
    title: "Daily Farm Life",
    description:
      "See how we care for our horses, manage the farm, and enjoy the beauty of nature.",
    image: "/gifs/gif3.gif",
  },
];

const featureList: string[] = [
  "Horse Health Insights",
  "Daily Tips",
  "Behind-the-Scenes Access",
  "Training Tutorials",
  "Riding Techniques",
  "Horse Care Advice",
];

export const Features = () => {
  return (
    <section className="container py-24 sm:py-32 space-y-8">
      <h2 className="text-3xl lg:text-4xl font-bold md:text-center">
        Many{" "}
        <UNderlineText className="underline-offset-10">OnlyHorse</UNderlineText>{" "}
        Features 🐎
      </h2>
      {/* badges */}
      <div className="flex flex-wrap md:justify-center gap-4">
        {featureList.map((feature) => (
          <div key={feature}>
            <Badge className="text-sm rounded-full" variant={"secondary"}>
              {feature}
            </Badge>
          </div>
        ))}
      </div>

      {/* grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map(({ title, description, image }) => (
          <Card key={title} className="flex flex-col">
            <CardHeader>
              <CardTitle>{title}</CardTitle>
            </CardHeader>

            <CardContent>{description}</CardContent>

            <CardFooter className="mt-auto">
              <img
                src={image}
                alt="Images of horses represented by a gif"
                className="rounded w-[250px] h-32 lg:w-[300px] mx-auto select-none pointer-events-none"
              />
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
};
