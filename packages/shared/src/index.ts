import {z} from "zod";
export const languageCodes=["kaa","uz","ru"] as const;
export type LanguageCode=(typeof languageCodes)[number];
export const studentCreateSchema=z.object({fullName:z.string().trim().min(2).max(100),grade:z.union([z.literal(3),z.literal(4)]),language:z.enum(languageCodes)});
export type StudentCreateInput=z.infer<typeof studentCreateSchema>;
export const apiSuccess=<T>(data:T)=>({success:true as const,data});
export const apiFailure=(code:string,message:string)=>({success:false as const,error:{code,message}});
