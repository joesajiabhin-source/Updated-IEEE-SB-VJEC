import { redirect } from "next/navigation";

// The chapters are no longer a separate page — they are the continuation
// of the home page. Keep the old route working by bouncing it to the
// chapters section of the single page.
export default function ChaptersPage() {
  redirect("/#chapters");
}
