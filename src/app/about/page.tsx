import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "About | IEEE SB VJEC",
  description:
    "Who we are — IEEE SB VJEC, the official IEEE community of Vimal Jyothi Engineering College. Our vision and our mission.",
};

// The About content now lives on the home page as a section of the single
// continuous page (hero → about → chapters → …). Keep the old route working
// for existing links and bookmarks by forwarding it to the section anchor.
export default function AboutPage() {
  redirect("/#about");
}
