import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { TOOLS, runTool, unauthorized } from "@/lib/api/tools";
import { hasApiKey } from "@/lib/auth";

const INSTRUCTIONS =
  "Controls Pawan's private life planner (habits, journal, goals, wishlist) and the content of their public portfolio. " +
  "Read with get_life or get_portfolio before changing things. Never copy anything from the life planner to the portfolio unless asked: the portfolio is public.";

function createServer() {
  const server = new McpServer({ name: "pawan-life-and-portfolio", version: "1.0.0" }, { instructions: INSTRUCTIONS });
  for (const tool of TOOLS) {
    server.registerTool(
      tool.name,
      {
        title: tool.title,
        description: tool.description,
        inputSchema: tool.input,
        annotations: { readOnlyHint: tool.kind === "read", destructiveHint: tool.kind === "destructive" },
      },
      async (input: unknown) => {
        const { result, error } = await runTool(tool, input);
        return { content: [{ type: "text" as const, text: error ?? JSON.stringify(result) }], isError: !!error };
      },
    );
  }
  return server;
}

/** The MCP server that Muse connects to. Each request stands alone, so there are no sessions. */
export async function POST(request: Request) {
  if (!hasApiKey(request)) return unauthorized();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await createServer().connect(transport);
  return transport.handleRequest(request);
}

// Without sessions there is nothing to stream or close.
const notAllowed = (request: Request) =>
  hasApiKey(request) ? new Response(null, { status: 405, headers: { Allow: "POST" } }) : unauthorized();
export { notAllowed as GET, notAllowed as DELETE };
