import { lifeTools } from "./life";
import { portfolioTools } from "./portfolio";
import { ToolError, type Tool } from "./tool";

/** Everything Muse can do. Both /api/mcp and /api/tools serve this list. */
export const TOOLS: Tool[] = [...lifeTools, ...portfolioTools];

/** Runs a tool on input that has already been checked. */
export async function runTool(tool: Tool, input: unknown): Promise<{ result?: unknown; error?: string; status: number }> {
  try {
    return { result: await tool.run(input), status: 200 };
  } catch (error) {
    if (error instanceof ToolError) return { error: error.message, status: 400 };
    console.error(`api: ${tool.name} failed`, error);
    return { error: "Something went wrong on the server. Try again.", status: 502 };
  }
}

export const unauthorized = () =>
  Response.json(
    { error: "Missing or wrong API key" },
    { status: 401, headers: { "WWW-Authenticate": "Bearer" } },
  );
