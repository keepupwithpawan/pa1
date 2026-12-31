"use client";

import { useActionState, useEffect } from "react";
import { login } from "@/app/session";
import { syncTheme, useTheme } from "@/lib/useTheme";
import { Button, Field, PageTitle, Shell, Window, inputClass } from "./ui";

export function Login() {
  const [error, action, pending] = useActionState(login, "");
  const [isDark] = useTheme();
  // This form goes away on signing in, which is when the saved theme can be read.
  useEffect(() => () => void syncTheme(), []);
  return (
    <Shell isDark={isDark}>
      <div className="mx-auto flex min-h-[70dvh] max-w-sm flex-col justify-center">
        <PageTitle title="Private" />
        <Window name="password.txt">
          <form action={action} className="space-y-4">
            <Field label="Password">
              <input name="password" type="password" autoComplete="current-password" required autoFocus className={inputClass} />
            </Field>
            {error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>}
            <Button primary type="submit" disabled={pending} className="w-full">
              {pending ? "Opening…" : "Open"}
            </Button>
          </form>
        </Window>
      </div>
    </Shell>
  );
}
