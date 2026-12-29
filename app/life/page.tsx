import type { Metadata } from "next";
import { Login } from "@/components/Login";
import { isSignedIn } from "@/lib/auth";
import { Planner } from "./Planner";

export const metadata: Metadata = {
  title: "Life",
  description: "Private",
  robots: { index: false, follow: false },
};

export default async function LifePage() {
  return (await isSignedIn()) ? <Planner /> : <Login />;
}
