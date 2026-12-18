"use client";

import dynamic from "next/dynamic";

// The 3D code (three.js) only downloads when someone opens /tour,
// so the standard site stays fast.
const Tour = dynamic(() => import("./Tour"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 flex items-center justify-center bg-black text-sm tracking-[0.3em] text-[#d8b26e] uppercase">
      Opening the doors…
    </div>
  ),
});

export default function TourLoader() {
  return <Tour />;
}
