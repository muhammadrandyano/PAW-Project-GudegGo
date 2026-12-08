### Testing Pertama (unit testing)
<img width="1780" height="871" alt="image" src="https://github.com/user-attachments/assets/686e899d-7553-4433-a431-5f96b6353b8e" />

### Testing ke dua (Integration Testing)
<img width="1917" height="642" alt="image" src="https://github.com/user-attachments/assets/2c430f45-7a57-4660-809d-212835264b11" />

### Testing Ke Tiga ( Code Coverage )
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/aea877e6-cbb9-4567-ace0-e3ef83b4af66" />
<img width="1906" height="648" alt="image" src="https://github.com/user-attachments/assets/13f0caad-254d-40bc-b4c2-44d468c45c28" />

# Laporan Pengujian Keamanan Aplikasi — Gudeg Go (Week 12)

- **Nama:** Muhammad Randyano
- **NIM:** 20240140271
- **Proyek:** Gudeg Go (Node.js, Express.js, EJS, PostgreSQL)
- **Lingkungan Uji:** [http://localhost:3000](http://localhost:3000/) (Postman & Browser)

---

## 1. Validasi Input Server-Side (`POST /api/produk`)
- **Payload Uji:** `{"nama":"","harga":15000,"stok":10}`
- **Hasil Sebelum Perbaikan:** **Rentan / Belum Tervalidasi** — Permintaan dengan `nama` kosong tetap diproses, mengembalikan status `201 Created`, dan tersimpan ke database.
- **Perbaikan:** Menambahkan validasi payload pada `api.controller.js` (`createProduk` & `updateProduk`) untuk memastikan `nama` wajib diisi (maksimal 150 karakter) serta `harga` dan `stok` berupa bilangan bulat non-negatif yang valid.
- **Hasil Sesudah Perbaikan:** **Aman** — Permintaan ditolak dengan status `400 Bad Request` dan pesan `{"status":"error","message":"Nama produk wajib diisi"}`.
- **Bukti Screenshot:**
  - Sebelum perbaikan: <img width="1024" height="576" alt="Validasi Sebelum Perbaikan" src="https://github.com/user-attachments/assets/85d85332-8989-492a-bdeb-d79336296a23" />
  - Sesudah perbaikan: <img width="1024" height="576" alt="Validasi Sesudah Perbaikan" src="https://github.com/user-attachments/assets/d45142f7-23c8-4d64-b524-0da38d318795" />

---

## 2. Sanitasi Input (`POST /api/produk`)
- **Payload Uji:** `{"nama":"  Rizki Ramadan <b>tes</b>  ","harga":15000,"stok":10}`
- **Hasil Sebelum Perbaikan:** **Rentan / Belum Tersanitasi** — Mengembalikan `201 Created` dan menyimpan nilai `nama` mentah beserta spasi berlebih dan tag HTML `<b>tes</b>`.
- **Perbaikan:** Menambahkan fungsi `sanitizeNama()` di `api.controller.js` untuk menghapus tag/karakter HTML `<` dan `>`, merapikan spasi ganda, dan melakukan `trim()` sebelum data disimpan.
- **Hasil Sesudah Perbaikan:** **Aman** — Mengembalikan `201 Created` dengan `"nama": "Rizki Ramadan tes"`.
- **Bukti Screenshot:**
  - Sebelum perbaikan: <img width="1024" height="576" alt="Sanitasi Sebelum Perbaikan" src="https://github.com/user-attachments/assets/5986aaa1-ec1b-4029-9de3-6fdbaf76a4de" />
  - Sesudah perbaikan: <img width="1024" height="576" alt="Sanitasi Sesudah Perbaikan" src="https://github.com/user-attachments/assets/4bd14cb0-6fbc-4837-b231-1c4b8f6c9936" />

---

## 3. HTML Escaping (`views/index.ejs` & `views/katalog.ejs`)
- **Data / Tampilan Uji:** Produk dengan tag HTML pada nama (`Rizki Ramadan <b>tes</b>`) di tabel inventaris halaman `/katalog`.
- **Hasil Pengujian:** **Aman** — Template EJS menggunakan tag auto-escape `<%= ... %>` (bukan `<%- ... %>`), sehingga tag HTML ditampilkan sebagai teks literal dan tidak di-render menjadi elemen HTML aktif.
- **Bukti Screenshot:**
  - Tampilan tabel inventaris `/katalog`: <img width="1024" height="576" alt="HTML Escaping Katalog" src="https://github.com/user-attachments/assets/9537f86f-3d82-4bd9-afc3-6919530ba01e" />

---

## 4. SQL Injection (`GET /api/produk/:id`)
- **Payload Uji:** `' OR '1'='1` (`http://localhost:3000/api/produk/'%20OR%20'1'%3D'1`)
- **Hasil Sebelum Perbaikan:** **Query Terparameterisasi, Error Handling Perlu Diperbaiki** — Kondisi `OR 1=1` tidak memanipulasi query SQL, namun parameter non-integer memicu `500 Internal Server Error` dengan pesan syntax PostgreSQL (`invalid input syntax for type integer`).
- **Perbaikan:** Menambahkan validasi parameter ID (`parseId()`) pada `api.controller.js` agar ID non-numerik langsung mengembalikan `400 Bad Request` (`"ID produk tidak valid"`) tanpa membocorkan detail error database.
- **Hasil Sesudah Perbaikan:** **Aman** — Mengembalikan status `400 Bad Request` dengan pesan `{"status":"error","message":"ID produk tidak valid"}`.
- **Bukti Screenshot:**
  - Sebelum perbaikan: <img width="1024" height="576" alt="SQLi Sebelum Perbaikan" src="https://github.com/user-attachments/assets/eaa53260-9858-40a6-b125-ba95cf8ae14c" />
  - Sesudah perbaikan: <img width="1024" height="576" alt="SQLi Sesudah Perbaikan" src="https://github.com/user-attachments/assets/f357b887-e7bf-4006-95c8-a12534aea9ae" />

---

## 5. Cross-Site Scripting / XSS (Widget Chat di `/katalog`)
- **Payload Uji:** `<script>alert('XSS dari ' + document.cookie)</script>` dan `<img src=x onerror=alert('XSS')>`
- **Hasil Sebelum Perbaikan:** **Rentan** — Fungsi `addMessage` pada `views/katalog.ejs` menyisipkan pesan menggunakan `.innerHTML`, sehingga berpotensi memproses markup/event handler HTML yang disisipkan.
- **Perbaikan:** Mengganti manipulasi `.innerHTML` pada fungsi `addMessage` menjadi pembuatan elemen DOM aman (`document.createElement` dan `document.createTextNode`) untuk tiap baris pesan.
- **Hasil Sesudah Perbaikan:** **Aman** — Payload ditampilkan sebagai teks aman di dalam bubble chat tanpa memicu eksekusi skrip atau event handler HTML.
- **Bukti Screenshot:**
  - Sebelum perbaikan: <img width="1024" height="576" alt="XSS Sebelum Perbaikan" src="https://github.com/user-attachments/assets/25cc9927-c98d-4dc4-954b-4b3962e47657" />
  - Sesudah perbaikan: <img width="1024" height="576" alt="XSS Sesudah Perbaikan" src="https://github.com/user-attachments/assets/a5905474-7246-43b7-9e0e-66601c9206ed" />
  
