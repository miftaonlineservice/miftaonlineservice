export async function requireAdmin(request, env) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)mifta_session=([^;]+)/);
  if (!match || !env.SESSION_SECRET) return Response.json({error:"লগইন প্রয়োজন।"},{status:401});
  const [payload, signature] = match[1].split(".");
  if (!payload || !signature || !(await verify(payload,signature,env.SESSION_SECRET))) {
    return Response.json({error:"সেশন মেয়াদোত্তীর্ণ। আবার লগইন করুন।"},{status:401});
  }
  try {
    const decoded = JSON.parse(atob(payload.replace(/-/g,"+").replace(/_/g,"/")));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now()/1000)) throw new Error();
  } catch {
    return Response.json({error:"সেশন মেয়াদোত্তীর্ণ। আবার লগইন করুন।"},{status:401});
  }
  return null;
}
async function verify(value,signature,secret) {
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const sig=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value));
  const expected=btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
  if(expected.length!==signature.length)return false;
  let diff=0;for(let i=0;i<expected.length;i++)diff|=expected.charCodeAt(i)^signature.charCodeAt(i);
  return diff===0;
}