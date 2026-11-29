import { requireAdmin } from "./auth.js";
export async function onRequestGet(ctx) {
  const denied = await requireAdmin(ctx.request, ctx.env);
  if (denied) return denied;
  const { results } = await ctx.env.DB.prepare("SELECT * FROM applications ORDER BY id DESC LIMIT 1000").all();
  return Response.json({ applications: results });
}
export async function onRequestPatch(ctx) {
  const denied = await requireAdmin(ctx.request, ctx.env);
  if (denied) return denied;
  const body = await ctx.request.json().catch(()=>({}));
  if (!Number.isInteger(body.id) || !["Pending","Approved","Rejected"].includes(body.status)) {
    return Response.json({error:"Invalid update"},{status:400});
  }
  await ctx.env.DB.prepare("UPDATE applications SET status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(body.status,body.id).run();
  return Response.json({ok:true});
}