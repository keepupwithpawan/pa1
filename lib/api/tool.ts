import { z } from "zod";

/** A problem the caller can fix, so its message is sent back to them. */
export class ToolError extends Error {}

export interface Tool {
  name: string;
  title: string;
  description: string;
  input: z.ZodObject;
  /** Tells the app which tools only read, and which can lose something. */
  kind: "read" | "write" | "destructive";
  run: (input: any) => Promise<unknown>;
}

/** Keeps `run`'s argument typed by the tool's own input. */
export const tool = <T extends z.ZodObject>(
  definition: Omit<Tool, "input" | "run"> & { input: T; run: (input: z.infer<T>) => Promise<unknown> },
): Tool => definition;

export const webLink = z
  .string()
  .max(2000)
  .regex(/^https?:\/\/\S+$/i, "Use a full https:// address");
