// Answers /api/events (the contact form) as the former Next.js API route
// pages/api/events.ts did; every other request is served from the static export.

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  LOGSNAG_API_TOKEN?: string;
  LOGSNAG_URL: string;
}

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });

const sendEvent = async (request: Request, env: Env) => {
  let body: Record<string, any> = {};

  if (request.headers.get("content-type")?.startsWith("application/json")) {
    try {
      body = JSON.parse((await request.text()) || "{}") ?? {};
    } catch {
      return new Response("Invalid JSON", { status: 400 });
    }
  }

  if (!env.LOGSNAG_API_TOKEN) {
    return json({ error: "LOGSNAG_API_TOKEN is not set" }, 500);
  }

  const { title, message, project, channel, icon, tags } = body;

  try {
    const res = await fetch(env.LOGSNAG_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.LOGSNAG_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        project,
        channel,
        event: title,
        description: message,
        icon,
        notify: true,
        tags,
      }),
    });

    if (!res.ok) {
      throw new Error(`Request failed with status code ${res.status}`);
    }
  } catch (error: any) {
    return json({ error: error.message }, 500);
  }

  return json({ message: "Event sent successfully" }, 200);
};

const worker = {
  async fetch(request: Request, env: Env) {
    if (new URL(request.url).pathname === "/api/events") {
      return sendEvent(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
