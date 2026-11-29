export async function onRequestPost({ request, env }) {
  try {
    const data = await request.json();
    const required = ["name","phone","area","address","type","package","router","onu"];
    for (const key of required) {
      if (typeof data[key] !== "string" || !data[key].trim()) {
        return Response.json({ error: "সব প্রয়োজনীয় তথ্য পূরণ করুন।" }, { status: 400 });
      }
    }
    if (data.name.length > 100 || data.address.length > 1000 || data.note?.length > 1000) {
      return Response.json({ error: "কিছু তথ্য নির্ধারিত সীমার চেয়ে বড়।" }, { status: 400 });
    }
    const phone = data.phone.replace(/[\s-]/g, "");
    if (!/^\+?[0-9]{10,15}$/.test(phone)) {
      return Response.json({ error: "সঠিক মোবাইল নম্বর দিন।" }, { status: 400 });
    }
    if (data.map && !/^https:\/\/(maps\.google\.[a-z.]+|www\.google\.[a-z.]+)\//i.test(data.map)) {
      return Response.json({ error: "Google Maps-এর সঠিক HTTPS লিংক দিন।" }, { status: 400 });
    }
    const appId = "MIFTA-" + new Date().toISOString().slice(0,10).replaceAll("-","") + "-" + crypto.randomUUID().slice(0,8).toUpperCase();
    await env.DB.prepare(`INSERT INTO applications
      (application_id,name,phone,altphone,area,address,map_url,connection_type,package_name,router,onu,preferred_time,note)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(appId,data.name.trim(),phone,(data.altphone||"").trim(),data.area.trim(),data.address.trim(),
        (data.map||"").trim(),data.type,data.package,data.router,data.onu,data.time||"",data.note||"").run();
    return Response.json({ ok: true, applicationId: appId });
  } catch (e) {
    return Response.json({ error: "আবেদন জমা দেওয়া যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" }, { status: 500 });
  }
}