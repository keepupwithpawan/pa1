import { z } from "zod";
import { TOOLS, runTool, unauthorized } from "@/lib/api/tools";
import { hasApiKey } from "@/lib/auth";

const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Runs one tool over plain HTTP, for iPhone Shortcuts and scripts. */
export async function POST(request: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!hasApiKey(request)) return unauthorized();
  const { name } = await params;
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return fail("No such tool. GET /api/tools lists them.", 404);
  const body = await request.text();
  let input: unknown;
  try {
    input = body ? JSON.parse(body) : {};
  } catch {
    return fail("The body isn’t valid JSON.", 400);
  }
  const parsed = tool.input.safeParse(input);
  if (!parsed.success) return fail(z.prettifyError(parsed.error), 400);
  const { result, error, status } = await runTool(tool, parsed.data);
  return error ? fail(error, status) : Response.json(result);
}
