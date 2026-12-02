import { describe, it, expect } from "vitest";
const request = require("supertest");
const app = require("../../app");

describe("Integration Testing API GudegGo", () => {
  it("GET /api/status mengembalikan status 200", async () => {
    const response = await request(app).get("/api/status");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.message).toBe(
      "Gudeg Go API berjalan normal"
    );
  });
});