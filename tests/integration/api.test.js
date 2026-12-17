
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../app";

describe("Integration Testing API GudegGo", () => {

    it("GET /api/status mengembalikan status 200", async () => {
        const response = await request(app).get("/api/status");

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
        expect(response.body.message).toBe(
            "Gudeg Go API berjalan normal"
        );
        expect(response.body.timestamp).toBeDefined();
    });

    it("GET /api/produk mengembalikan daftar produk", async () => {
        const response = await request(app).get("/api/produk");

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
        expect(Array.isArray(response.body.data)).toBe(true);
    });

    it("GET /api/produk/:id menolak ID tidak valid", async () => {
        const response = await request(app).get("/api/produk/abc");

        expect(response.status).toBe(400);
        expect(response.body.status).toBe("error");
        expect(response.body.message).toBe("ID produk tidak valid");
    });

    it("GET /api/produk/:id mengembalikan 404 jika produk tidak ditemukan", async () => {
        const response = await request(app).get("/api/produk/999999999");

        expect(response.status).toBe(404);
        expect(response.body.status).toBe("error");
    });

    it("POST /api/produk menolak data tidak valid", async () => {
        const response = await request(app)
            .post("/api/produk")
            .send({
                nama: "",
                harga: -100,
                stok: -5
            });

        expect(response.status).toBe(400);
        expect(response.body.status).toBe("error");
    });

    it("PUT /api/produk/:id menolak ID tidak valid", async () => {
        const response = await request(app)
            .put("/api/produk/abc")
            .send({
                nama: "Gudeg Test",
                harga: 35000,
                stok: 10
            });

        expect(response.status).toBe(400);
        expect(response.body.status).toBe("error");
    });

    it("DELETE /api/produk/:id menolak ID tidak valid", async () => {
        const response = await request(app)
            .delete("/api/produk/abc");

        expect(response.status).toBe(400);
        expect(response.body.status).toBe("error");
    });

    it("POST /api/chat menolak pesan kosong", async () => {
        const response = await request(app)
            .post("/api/chat")
            .send({
                message: ""
            });

        expect(response.status).toBe(400);
    });

});
