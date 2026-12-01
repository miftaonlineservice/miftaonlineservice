
export async function getCustomer(request, env) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)mifta_customer_session=([^;]+)/);

  if (!match || !env.SESSION_SECRET) return null;

  const [payload, signature] = match[1].split(".");

  if (!payload || !signature ||
      !(await verify(payload, signature, env.SESSION_SECRET))) {
    return null;
  }

  try {
    const data = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    );

    if (!data.exp || data.exp < Math.floor(Date.now() / 1000) ||
        !data.customerId) return null;

    const row = await env.DB.prepare(
      "SELECT customer_id,name,phone,package_name,status,due_amount,due_date FROM customers WHERE customer_id=?"
    ).bind(data.customerId).first();

    return row || null;
  } catch {
    return null;
  }
}

export async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value)
  );

  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function verify(value, signature, secret) {
  const expected = await sign(value, secret);

  if (expected.length !== signature.length) return false;

  let diff = 0;

  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  }

  return diff === 0;
}

export async function hashPassword(password, salt) {
  const enc = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: enc.encode(salt),
      iterations: 100000,
      hash: "SHA-256"
    },
    key,
    256
  );

  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

export function cookieFor(customerId, env) {
  return null;
}
