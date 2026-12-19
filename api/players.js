process.env.UPSTASH_REDIS_REST_URL=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL;
process.env.UPSTASH_REDIS_REST_TOKEN=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN;
// GET /api/players  (read by the website)
module.exports=async(req,res)=>{
 res.setHeader("Access-Control-Allow-Origin","*");res.setHeader("Cache-Control","no-store");
 const r=await fetch(process.env.UPSTASH_REDIS_REST_URL,{method:"POST",headers:{Authorization:"Bearer "+process.env.UPSTASH_REDIS_REST_TOKEN},body:JSON.stringify(["HGETALL","players"])});
 const a=(await r.json()).result||[],out=[];
 for(let i=1;i<a.length;i+=2)out.push(JSON.parse(a[i]));
 res.status(200).json(out);
};
