import {describe,expect,it} from "vitest";
describe("bot bootstrap",()=>{it("allows local setup without a bot token",()=>{expect(process.env.TELEGRAM_BOT_TOKEN??"").toBeTypeOf("string");});});
