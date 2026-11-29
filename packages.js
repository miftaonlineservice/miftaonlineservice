import { requireAdmin } from "./auth.js";
export async function onRequestGet(ctx) {
  const denied = await requireAdmin(ctx.request, ctx.env); if (denied) return denied;
  const { results } = await ctx.env.DB.prepare("SELECT * FROM packages ORDER BY sort_order, id").all();
  return Response.json({ packages: results });
}
export async function onRequestPost(ctx) {
  const denied = await requireAdmin(ctx.request, ctx.env); if (denied) return denied;
  const b = await ctx.request.json().catch(()=>({}));
  const name = String(b.name||"").trim(); const speed = Number(b.speed_mbps); const price = Number(b.price_bdt);
  if (!name || name.length>100 || !Number.isFinite(speed) || speed<=0 || speed>10000 || !Number.isInteger(price) || price<0 || price>10000000) return Response.json({error:"প্যাকেজের নাম, Mbps ও সঠিক মূল্য দিন।"},{status:400});
  const active = b.active === false ? 0 : 1;
  await ctx.env.DB.prepare("INSERT INTO packages(name,speed_mbps,price_bdt,active) VALUES(?,?,?,?)").bind(name,speed,price,active).run();
  return Response.json({ok:true});
}
export async function onRequestPatch(ctx) {
  const denied = await requireAdmin(ctx.request, ctx.env); if (denied) return denied;
  const b = await ctx.request.json().catch(()=>({})); const id=Number(b.id);
  const name=String(b.name||"").trim(); const speed=Number(b.speed_mbps); const price=Number(b.price_bdt);
  if (!Number.isInteger(id) || id<1 || !name || name.length>100 || !Number.isFinite(speed) || speed<=0 || speed>10000 || !Number.isInteger(price) || price<0 || price>10000000) return Response.json({error:"সঠিক প্যাকেজ তথ্য দিন।"},{status:400});
  await ctx.env.DB.prepare("UPDATE packages SET name=?,speed_mbps=?,price_bdt=?,active=? WHERE id=?").bind(name,speed,price,b.active===false?0:1,id).run();
  return Response.json({ok:true});
}
export async function onRequestDelete(ctx) {
  const denied = await requireAdmin(ctx.request, ctx.env); if (denied) return denied;
  const b = await ctx.request.json().catch(()=>({})); const id=Number(b.id);
  if (!Number.isInteger(id)||id<1) return Response.json({error:"সঠিক প্যাকেজ নির্বাচন করুন।"},{status:400});
  await ctx.env.DB.prepare("DELETE FROM packages WHERE id=?").bind(id).run();
  return Response.json({ok:true});
}
