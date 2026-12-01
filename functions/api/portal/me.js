import { getCustomer } from "./auth.js";
export async function onRequestGet({request,env}){const customer=await getCustomer(request,env);if(!customer)return Response.json({error:"লগইন প্রয়োজন।"},{status:401});return Response.json({customer});}
