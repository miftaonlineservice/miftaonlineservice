export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare("SELECT id, name, speed_mbps, price_bdt, active FROM packages WHERE active=1 ORDER BY sort_order, id").all();
    return Response.json({ packages: results });
  } catch (e) {
    return Response.json({ error: "প্যাকেজ লোড করা যায়নি।" }, { status: 500 });
  }
}
