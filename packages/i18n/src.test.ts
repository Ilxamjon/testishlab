import {readFileSync} from "node:fs";
import {describe,expect,it} from "vitest";
const load=(name:string)=>JSON.parse(readFileSync(new URL(`./locales/${name}.json`,import.meta.url),"utf8")) as Record<string,string>;
describe("translations",()=>{it("uses the same keys in all supported languages",()=>{const uz=load("uz");const kaa=load("kaa");const ru=load("ru");expect(Object.keys(uz).sort()).toEqual(Object.keys(kaa).sort());expect(Object.keys(uz).sort()).toEqual(Object.keys(ru).sort());});});
