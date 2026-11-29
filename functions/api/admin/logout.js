export async function onRequestPost() {
  return new Response(JSON.stringify({ ok: true }), { headers: {
    "Content-Type":"application/json",
    "Set-Cookie":"mifta_session=; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=0"
  }});
}