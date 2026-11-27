import {describe,expect,it} from "vitest";
import uz from "./locales/uz.json";import kaa from "./locales/kaa.json";import ru from "./locales/ru.json";
describe("translations",()=>{it("uses the same keys in all supported languages",()=>{expect(Object.keys(uz).sort()).toEqual(Object.keys(kaa).sort());expect(Object.keys(uz).sort()).toEqual(Object.keys(ru).sort());});});
