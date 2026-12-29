import { z } from "zod";
import { TOOLS, unauthorized } from "@/lib/api/tools";
import { hasApiKey } from "@/lib/auth";

/** Lists every tool, for apps that use plain HTTP instead of MCP. */
export async function GET(request: Request) {
  if (!hasApiKey(request)) return unauthorized();
  return Response.json({
    usage: "POST /api/tools/{name} with the input as JSON.",
    tools: TOOLS.map(({ name, description, input }) => ({ name, description, input: z.toJSONSchema(input, { io: "input" }) })),
  });
}
