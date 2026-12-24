import { describe, it, expect } from "vitest";
import worker from "../worker.js";

const request = (path: string, method = "GET") =>
  worker.fetch(new Request(`https://mcp.rifts.to${path}`, { method }), {});

describe("the bare origin", () => {
  it.each(["GET", "HEAD"])("redirects %s to the setup page", async (method) => {
    const response = await request("/", method);
    expect(response.status).toBe(301);
    expect(response.headers.get("Location")).toBe("https://rifts.to/en/mcp");
  });

  it("does not redirect a POST, which is a client with the wrong URL", async () => {
    expect((await request("/", "POST")).status).toBe(404);
  });
});

describe("every other path is unaffected", () => {
  it("still answers 404 for an unknown path", async () => {
    expect((await request("/nope")).status).toBe(404);
  });

  it("still answers 405 for GET /mcp", async () => {
    expect((await request("/mcp")).status).toBe(405);
  });

  it("still challenges an unauthenticated POST /mcp", async () => {
    const response = await request("/mcp", "POST");
    expect(response.status).toBe(401);
    expect(response.headers.get("WWW-Authenticate")).toContain("resource_metadata=");
  });

  it("still serves the resource metadata", async () => {
    const response = await request("/.well-known/oauth-protected-resource");
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ resource: "https://mcp.rifts.to" });
  });
});
