process.env.TIER_SECRET=process.env.TIER_SECRET||"amaan123";
process.env.UPSTASH_REDIS_REST_URL=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL;
process.env.UPSTASH_REDIS_REST_TOKEN=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN;
// POST /api/tier-update  (called by the Discord bot)
const MODES=["sword","crystal","axe","mace","nethpot","smp","uhc","diapot"];
const norm=s=>String(s||"").toLowerCase().replace(/[^a-z]/g,"");
const redis=async cmd=>{const r=await fetch(process.env.UPSTASH_REDIS_REST_URL,{method:"POST",headers:{Authorization:"Bearer "+process.env.UPSTASH_REDIS_REST_TOKEN},body:JSON.stringify(cmd)});return (await r.json()).result};
const pick=(o,keys)=>{for(const k of keys){if(o[k]!==undefined&&o[k]!==null)return o[k]}};
module.exports=async(req,res)=>{
 res.setHeader("Access-Control-Allow-Origin","*");res.setHeader("Access-Control-Allow-Headers","*");
 if(req.method==="OPTIONS")return res.status(204).end();
 if(req.method!=="POST")return res.status(405).json({error:"POST only"});
 const b=typeof req.body==="string"?JSON.parse(req.body||"{}"):(req.body||{});
 console.log("tier-update payload:",JSON.stringify(b),"headers:",JSON.stringify(req.headers));
 const h=req.headers,auth=(h.authorization||"").replace(/^Bearer\s+/i,"");
 const secret=h["x-secret"]||h["x-api-key"]||h["x-webhook-secret"]||auth||b.secret||b.token;
 if(!process.env.TIER_SECRET||secret!==process.env.TIER_SECRET)return res.status(401).json({error:"bad secret"});
 const name=pick(b,["player","username","name","ign","minecraft_username"]);
 const mode=norm(pick(b,["gamemode","mode","kit","game_mode"]));
 const tier=String(pick(b,["tier","result","rank"])||"").toUpperCase().replace(/\s/g,"");
 const region=pick(b,["region"]);
 if(!name||!MODES.includes(mode)||!/^(HT|LT)[1-5]$/.test(tier))return res.status(400).json({error:"need player, gamemode, tier (e.g. HT3)",got:b});
 const key=String(name).toLowerCase();
 const old=await redis(["HGET","players",key]);
 const p=old?JSON.parse(old):{name:String(name),tiers:{}};
 p.name=String(name);p.tiers[mode]=tier;if(region)p.region=String(region).toUpperCase();
 await redis(["HSET","players",key,JSON.stringify(p)]);
 res.status(200).json({ok:true,player:p});
};
