import { requireAdmin } from "./auth.js";
import { hashPassword } from "../portal/auth.js";

export async function onRequestGet(ctx) {
  try {
    const denied = await requireAdmin(ctx.request, ctx.env);
    if (denied) return denied;
    const { results } = await ctx.env.DB.prepare(
      "SELECT id,customer_id,name,phone,package_name,status,due_amount,due_date,created_at FROM customers ORDER BY id DESC LIMIT 1000"
    ).all();
    return Response.json({ customers: results || [] });
  } catch (error) {
    console.error("customers GET failed:", error);
    return Response.json({ error: "গ্রাহক তালিকা লোড করা যায়নি। ডেটাবেজ সংযোগ পরীক্ষা করুন।" }, { status: 500 });
  }
}

export async function onRequestPost(ctx) {
  try {
    const denied = await requireAdmin(ctx.request, ctx.env);
    if (denied) return denied;
    if (!ctx.env.DB) return Response.json({ error: "D1 ডেটাবেজ binding (DB) পাওয়া যায়নি।" }, { status: 500 });

    const b = await ctx.request.json().catch(() => ({}));
    const customerId = String(b.customer_id || "").trim();
    const name = String(b.name || "").trim();
    const phone = String(b.phone || "").trim();
    const password = String(b.password || "");
    const packageName = String(b.package_name || "").trim();
    const dueAmount = b.due_amount === "" || b.due_amount == null ? null : Number(b.due_amount);

    if (!/^[A-Za-z0-9_-]{3,40}$/.test(customerId)) return Response.json({ error: "Customer ID ৩–৪০ অক্ষরের হতে হবে; ইংরেজি অক্ষর ও সংখ্যা ব্যবহার করুন।" }, { status: 400 });
    if (!name || name.length > 100) return Response.json({ error: "গ্রাহকের সঠিক নাম দিন।" }, { status: 400 });
    if (!/^\+?[0-9\s-]{10,16}$/.test(phone)) return Response.json({ error: "সঠিক মোবাইল নম্বর দিন।" }, { status: 400 });
    if (password.length < 8) return Response.json({ error: "Password কমপক্ষে ৮ অক্ষরের হতে হবে।" }, { status: 400 });
    if (dueAmount !== null && (!Number.isFinite(dueAmount) || dueAmount < 0)) return Response.json({ error: "বকেয়া বিল শূন্য বা তার বেশি সংখ্যা হতে হবে।" }, { status: 400 });

    const salt = crypto.randomUUID();
    const hash = await hashPassword(password, salt);
    await ctx.env.DB.prepare(
      "INSERT INTO customers(customer_id,name,phone,package_name,status,due_amount,due_date,password_hash) VALUES(?,?,?,?,?,?,?,?)"
    ).bind(customerId, name, phone, packageName, "Active", dueAmount, null, salt + ":" + hash).run();
    return Response.json({ ok: true, customer_id: customerId });
  } catch (error) {
    console.error("customers POST failed:", error);
    const message = String(error?.message || "");
    if (/unique|constraint/i.test(message)) return Response.json({ error: "এই Customer ID আগে থেকেই আছে। অন্য Customer ID ব্যবহার করুন।" }, { status: 409 });
    return Response.json({ error: "গ্রাহক তৈরি করা যায়নি। ডেটাবেজের ত্রুটি: " + (message || "অজানা সমস্যা") }, { status: 500 });
  }
}

export async function onRequestPatch(ctx) {
  try {
    const denied = await requireAdmin(ctx.request, ctx.env);
    if (denied) return denied;
    const b = await ctx.request.json().catch(() => ({}));
    const id = Number(b.id);
    if (!Number.isInteger(id) || id < 1) return Response.json({ error: "Customer record ID প্রয়োজন।" }, { status: 400 });

    if (b.password) {
      const password = String(b.password);
      if (password.length < 8) return Response.json({ error: "Password কমপক্ষে ৮ অক্ষরের হতে হবে।" }, { status: 400 });
      const salt = crypto.randomUUID();
      const hash = await hashPassword(password, salt);
      await ctx.env.DB.prepare("UPDATE customers SET password_hash=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(salt + ":" + hash, id).run();
      return Response.json({ ok: true });
    }

    const status = b.status === "Inactive" ? "Inactive" : "Active";
    const dueAmount = b.due_amount === "" || b.due_amount == null ? null : Number(b.due_amount);
    await ctx.env.DB.prepare(
      "UPDATE customers SET name=?,phone=?,package_name=?,status=?,due_amount=?,due_date=?,updated_at=CURRENT_TIMESTAMP WHERE id=?"
    ).bind(String(b.name || ""), String(b.phone || ""), String(b.package_name || ""), status, dueAmount, b.due_date || null, id).run();
    return Response.json({ ok: true });
  } catch (error) {
    console.error("customers PATCH failed:", error);
    return Response.json({ error: "গ্রাহকের তথ্য পরিবর্তন করা যায়নি। ডেটাবেজের ত্রুটি: " + String(error?.message || "অজানা সমস্যা") }, { status: 500 });
  }
}
