import { hashPassword, sign } from "./auth.js";
export async function onRequestPost({request,env}){
  try{
    const {customer_id,password}=await request.json();
    if(typeof customer_id!=="string"||typeof password!=="string"||!customer_id.trim()||!password) return Response.json({error:"Customer ID ও Password দিন।"},{status:400});
    if(!env.SESSION_SECRET) return Response.json({error:"পোর্টাল সেটআপ সম্পূর্ণ হয়নি।"},{status:503});
    const c=await env.DB.prepare("SELECT customer_id,name,phone,package_name,status,due_amount,due_date,password_hash FROM customers WHERE customer_id=?").bind(customer_id.trim()).first();
    if(!c) return Response.json({error:"Customer ID অথবা Password সঠিক নয়।"},{status:401});
    const [salt,stored]=String(c.password_hash).split(":");
    const candidate=await hashPassword(password,salt);
    if(!stored||candidate!==stored) return Response.json({error:"Customer ID অথবা Password সঠিক নয়।"},{status:401});
    if(c.status!=="Active") return Response.json({error:"আপনার অ্যাকাউন্ট বর্তমানে সক্রিয় নয়। অফিসে যোগাযোগ করুন।"},{status:403});
    const payload=btoa(JSON.stringify({customerId:c.customer_id,exp:Math.floor(Date.now()/1000)+12*60*60})).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
    const signature=await sign(payload,env.SESSION_SECRET);
    delete c.password_hash;
    return new Response(JSON.stringify({ok:true,customer:c}),{headers:{"Content-Type":"application/json","Set-Cookie":`mifta_customer_session=${payload}.${signature}; HttpOnly; Secure; SameSite=Strict; Path=/api/portal; Max-Age=43200`}});
  }catch{return Response.json({error:"লগইন করা যায়নি। পরে আবার চেষ্টা করুন।"},{status:500});}
}
