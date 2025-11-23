import redis from "./config/redis.js";

async function test() {
  try {
    await redis.set("greeting", "Hello CV!!!!!!!");
    const value = await redis.get("greeting");

    console.log("Redis says:", value);
  } catch (err) {
    console.error("Redis Test Error:", err);
  } finally {
    redis.disconnect();
  }
}

test();
