import type { Metadata } from "next";
import { Login } from "@/components/Login";
import { isSignedIn } from "@/lib/auth";
import { getAllContent } from "@/lib/content";
import { Admin } from "./Admin";

export const metadata: Metadata = {
  title: "Admin",
  description: "Private",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!(await isSignedIn())) return <Login />;
  return <Admin {...await getAllContent()} />;
}
