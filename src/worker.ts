export interface Env {
  DB: D1Database;
  ASSETS: R2Bucket;
  RENDER_QUEUE: Queue;
  APP_ENV: string;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*", "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "content-type,authorization" }
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,OPTIONS",
      "access-control-allow-headers": "content-type,authorization"
    }});

    if (url.pathname === "/api/health") {
      try {
        const result = await env.DB.prepare("SELECT 1 AS ok").first<{ok:number}>();
        const schema = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('render_jobs','render_segments')").all<{name:string}>();
        const tables = new Set((schema.results ?? []).map(row => row.name));
        return json({ ok: result?.ok === 1, renderSchemaReady: tables.has("render_jobs") && tables.has("render_segments"), service: "cds-studio-api", environment: env.APP_ENV });
      } catch {
        return json({ ok: false, error: "database_unavailable" }, 503);
      }
    }

    if (url.pathname === "/api/projects" && request.method === "GET") {
      const userId = url.searchParams.get("userId");
      if (!userId) return json({ error: "userId_required" }, 400);
      const { results } = await env.DB.prepare(
        "SELECT id,title,visual_style,description,created_at,updated_at FROM projects WHERE user_id=? ORDER BY updated_at DESC LIMIT 100"
      ).bind(userId).all();
      return json({ projects: results });
    }

    if (url.pathname === "/api/projects" && request.method === "POST") {
      const body = await request.json() as { userId?: string; title?: string; style?: string; description?: string };
      if (!body.userId || !body.title?.trim()) return json({ error: "userId_and_title_required" }, 400);
      const id = crypto.randomUUID();
      const style = body.style === "anime" ? "anime" : "african";
      await env.DB.prepare(
        "INSERT INTO projects (id,user_id,title,visual_style,description) VALUES (?,?,?,?,?)"
      ).bind(id, body.userId, body.title.trim(), style, body.description ?? "").run();
      return json({ id, title: body.title.trim(), style }, 201);
    }

    if (url.pathname === "/api/renders" && request.method === "POST") {
      const body = await request.json() as { projectId?: string };
      if (!body.projectId) return json({ error: "projectId_required" }, 400);
      const project = await env.DB.prepare("SELECT id FROM user_projects WHERE id=?").bind(body.projectId).first<{id:string}>();
      if (!project) return json({ error: "project_not_found" }, 404);
      const id = crypto.randomUUID();
      await env.DB.prepare("INSERT INTO render_jobs (id,project_id,status) VALUES (?,?,'queued')")
        .bind(id, body.projectId).run();
      try {
        await env.RENDER_QUEUE.send({ renderId: id, projectId: body.projectId });
      } catch {
        await env.DB.prepare("UPDATE render_jobs SET status='failed', error_message='queue_unavailable', updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run();
        return json({ error: "render_queue_unavailable", renderId: id }, 503);
      }
      return json({ id, status: "queued" }, 202);
    }

    const renderMatch = url.pathname.match(/^\/api\/renders\/([a-f0-9-]+)$/i);
    if (renderMatch && request.method === "GET") {
      const job = await env.DB.prepare(
        "SELECT id,project_id,status,progress,segment_total,segment_completed,output_key,error_message,created_at,updated_at FROM render_jobs WHERE id=?"
      ).bind(renderMatch[1]).first();
      if (!job) return json({ error: "render_not_found" }, 404);
      return json({ render: job });
    }

    return json({ error: "not_found" }, 404);
  },

  async queue(batch: MessageBatch, env: Env): Promise<void> {
    for (const message of batch.messages) {
      const payload = message.body as { renderId?: string };
      if (!payload.renderId) { message.ack(); continue; }
      // The container renderer is the next integration step. Keep the job in a
      // truthful preparing state; never mark it complete without a verified MP4.
      await env.DB.prepare("UPDATE render_jobs SET status='preparing', updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='queued'")
        .bind(payload.renderId).run();
      message.ack();
    }
  }
};
