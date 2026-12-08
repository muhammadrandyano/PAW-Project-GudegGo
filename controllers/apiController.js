const produkModel = require('../models/produkModel');

function sanitizeNama(rawNama) {
    if (typeof rawNama !== 'string') return '';
    return rawNama
        .replace(/<[^>]*>/g, '')       // Hapus tag HTML seperti <b>, <script>, dll.
        .replace(/[<>]/g, '')           // Hapus sisa karakter < atau >
        .replace(/\s+/g, ' ')           // Rapikan spasi berlebih / ganda
        .trim();
}

function parsePositiveInt(value) {
    if (typeof value === 'boolean') return null;
    if (typeof value === 'string' && value.trim() === '') return null;
    const num = Number(value);
    if (!Number.isInteger(num) || num < 0 || num > 1000000000) return null;
    return num;
}

function parseId(rawId) {
    if (typeof rawId !== 'string' || !/^\d+$/.test(rawId.trim())) {
        return null;
    }
    const id = Number(rawId.trim());
    if (!Number.isSafeInteger(id) || id <= 0) return null;
    return id;
}

function validateProdukPayload(body) {
    if (!body || typeof body !== 'object') {
        return { error: "Body permintaan tidak valid" };
    }

    const nama = sanitizeNama(body.nama);
    if (!nama) {
        return { error: "Nama produk wajib diisi" };
    }
    if (nama.length > 150) {
        return { error: "Nama produk maksimal 150 karakter" };
    }

    const harga = parsePositiveInt(body.harga);
    if (harga === null) {
        return { error: "Harga harus berupa bilangan bulat non-negatif yang valid" };
    }

    const stok = parsePositiveInt(body.stok);
    if (stok === null) {
        return { error: "Stok harus berupa bilangan bulat non-negatif yang valid" };
    }

    return { value: { nama, harga, stok } };
}

// GET /api/status (Tetap dipertahankan)
exports.getStatus = (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Gudeg Go API berjalan normal",
        timestamp: new Date().toISOString()
    });
};

// GET /api/produk
exports.getProduk = async (req, res) => {
    try {
        const dataProduk = await produkModel.getAllProduk();
        res.status(200).json({ status: "success", data: dataProduk });
    } catch (error) {
        res.status(500).json({ status: "error", message: "Terjadi kesalahan pada server" });
    }
};

// GET /api/produk/:id
exports.getProdukById = async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({ status: "error", message: "ID produk tidak valid" });
        }

        const produk = await produkModel.getProdukById(id);
        if (!produk) return res.status(404).json({ status: "error", message: "Produk tidak ditemukan" });
        res.status(200).json({ status: "success", data: produk });
    } catch (error) {
        res.status(500).json({ status: "error", message: "Terjadi kesalahan pada server" });
    }
};

// POST /api/produk
exports.createProduk = async (req, res) => {
    try {
        const { error, value } = validateProdukPayload(req.body);
        if (error) {
            return res.status(400).json({ status: "error", message: error });
        }

        const produkBaru = await produkModel.createProduk(value.nama, value.harga, value.stok);
        res.status(201).json({ status: "success", message: "Produk ditambahkan", data: produkBaru });
    } catch (error) {
        res.status(500).json({ status: "error", message: "Terjadi kesalahan pada server" });
    }
};

// PUT /api/produk/:id
exports.updateProduk = async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({ status: "error", message: "ID produk tidak valid" });
        }

        const { error, value } = validateProdukPayload(req.body);
        if (error) {
            return res.status(400).json({ status: "error", message: error });
        }

        const produkUpdate = await produkModel.updateProduk(id, value.nama, value.harga, value.stok);
        if (!produkUpdate) return res.status(404).json({ status: "error", message: "Produk tidak ditemukan" });
        res.status(200).json({ status: "success", message: "Produk diperbarui", data: produkUpdate });
    } catch (error) {
        res.status(500).json({ status: "error", message: "Terjadi kesalahan pada server" });
    }
};

// DELETE /api/produk/:id
exports.deleteProduk = async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({ status: "error", message: "ID produk tidak valid" });
        }

        const produkHapus = await produkModel.deleteProduk(id);
        if (!produkHapus) return res.status(404).json({ status: "error", message: "Produk tidak ditemukan" });
        res.status(200).json({ status: "success", message: "Produk dihapus", data: produkHapus });
    } catch (error) {
        res.status(500).json({ status: "error", message: "Terjadi kesalahan pada server" });
    }
};