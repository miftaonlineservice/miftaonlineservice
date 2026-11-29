export async function onRequestPost({ request, env }) {
  const { password } = await request.json().catch(() => ({}));
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    return Response.json({ error: "অ্যাডমিন সেটআপ সম্পূর্ণ হয়নি।" }, { status: 503 });
  }
  if (typeof password !== "string" || password !== env.ADMIN_PASSWORD) {
    return Response.json({ error: "পাসওয়ার্ড সঠিক নয়।" }, { status: 401 });
  }
  const expires = Math.floor(Date.now()/1000) + 8*60*60;
  const payload = btoa(JSON.stringify({ exp: expires })).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
  const signature = await sign(payload, env.SESSION_SECRET);
  return new Response(JSON.stringify({ ok: true }), { headers: {
    "Content-Type":"application/json",
    "Set-Cookie": `mifta_session=${payload}.${signature}; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=28800`
  }});
}
async function sign(value, secret) {
  const key = await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const sig = await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
}