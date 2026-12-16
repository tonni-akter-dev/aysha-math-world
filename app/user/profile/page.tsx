import { redirect } from "next/navigation";

// The old template dashboard moved to /dashboard.
export default function OldProfile() {
  redirect("/dashboard");
}
