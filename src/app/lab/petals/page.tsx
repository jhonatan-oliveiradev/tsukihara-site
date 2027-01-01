import type { Metadata } from "next";
import { PetalComparison } from "./petal-comparison";

export const metadata: Metadata = {
  title: "Laboratório: vento de pétalas — Tsukihara",
  robots: { index: false, follow: false },
};

export default function PetalLabPage() {
  return <PetalComparison />;
}
