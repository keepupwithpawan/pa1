"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { checkPassword, endSession, startSession } from "@/lib/auth";
import { db } from "@/lib/supabase";

const MAX_ATTEMPTS = 10;
const WINDOW = 15 * 60 * 1000;

export async function login(_: string, form: FormData): Promise<string> {
  if (!process.env.LIFE_PASSWORD) return "LIFE_PASSWORD isn’t set on the server.";

  // Failed attempts are counted per visitor, once there is a database to count in.
  const client = db();
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const visitor = createHash("sha256").update(ip).digest("hex");
  if (client) {
    const { count } = await client
      .from("login_attempts")
      .select("id", { count: "exact" })
      .eq("visitor", visitor)
      .gte("created_at", new Date(Date.now() - WINDOW).toISOString())
      .limit(1);
    if (count >= MAX_ATTEMPTS) return "Too many attempts. Try again in 15 minutes.";
  }

  if (!checkPassword(String(form.get("password") ?? ""))) {
    await client?.from("login_attempts").insert({ visitor });
    return "That password isn’t right. Try again.";
  }
  await startSession();
  revalidatePath("/life");
  revalidatePath("/admin");
  return "";
}

export async function logout() {
  await endSession();
  revalidatePath("/life");
  revalidatePath("/admin");
}
