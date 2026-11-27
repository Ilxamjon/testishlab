import {describe,expect,it} from "vitest";
import {languageCodes,studentCreateSchema} from "./index.js";
describe("shared contracts",()=>{it("supports the three product languages",()=>{expect(languageCodes).toEqual(["kaa","uz","ru"]);});it("validates a grade 3 or 4 student",()=>{expect(studentCreateSchema.safeParse({fullName:"Ali Valiyev",grade:3,language:"uz"}).success).toBe(true);expect(studentCreateSchema.safeParse({fullName:"A",grade:5,language:"uz"}).success).toBe(false);});});
