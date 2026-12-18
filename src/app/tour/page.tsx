import type { Metadata } from "next";
import { Limelight } from "next/font/google";
import TourLoader from "@/components/tour/TourLoader";

const deco = Limelight({ weight: "400", subsets: ["latin"], variable: "--font-deco" });

export const metadata: Metadata = {
  title: "The Tour · Jerome Stephenson",
  description: "Walk through my projects room by room.",
};

export default function TourPage() {
  return (
    <main className={deco.variable}>
      <TourLoader />
    </main>
  );
}
