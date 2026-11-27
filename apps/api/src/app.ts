import Fastify,{type FastifyInstance} from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import {env} from "./config/env.js";
export async function buildApp():Promise<FastifyInstance>{
 const app=Fastify({logger:{level:env.LOG_LEVEL},requestIdHeader:"x-request-id",genReqId:()=>crypto.randomUUID()});
 await app.register(helmet);
 await app.register(cors,{origin:env.CORS_ORIGIN.split(",").map(v=>v.trim()),credentials:true});
 await app.register(rateLimit,{max:100,timeWindow:"1 minute"});
 app.get("/health",async()=>({success:true,data:{status:"ok",service:"testishlab-api"}}));
 app.get("/health/ready",async(_req,reply)=>{if(env.DATABASE_URL)return reply.code(503).send({success:false,error:{code:"DATABASE_CHECK_NOT_CONFIGURED",message:"Database readiness check is not configured yet."}});return {success:true,data:{status:"ready",database:"not_configured"}};});
 app.setNotFoundHandler((_req,reply)=>reply.code(404).send({success:false,error:{code:"NOT_FOUND",message:"The requested endpoint was not found."}}));
 app.setErrorHandler((error,request,reply)=>{request.log.error({err:error},"Request failed");const status=error.statusCode&&error.statusCode>=400?error.statusCode:500;return reply.code(status).send({success:false,error:{code:status>=500?"INTERNAL_ERROR":"REQUEST_ERROR",message:status>=500?"An unexpected error occurred.":error.message}});});
 return app;
}
