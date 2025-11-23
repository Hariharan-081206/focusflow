
import request from "supertest";
import app from "../app.js";

describe("health", () => {
  test("GET / should return 200", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
  });
});
