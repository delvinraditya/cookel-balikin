# Catatan Pinjaman

Catatan uang dan barang yang dipinjam teman. Siapa pun bisa melihat daftarnya, hanya admin yang bisa mengubahnya.

## Menjalankan

1. `npm install`
2. Salin `.env.example` menjadi `.env.local`, lalu isi semua nilainya.
   `SESSION_SECRET` bisa dibuat dengan:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
3. `npm run db:migrate` untuk membuat tabel.
4. `npm run dev`, lalu buka http://localhost:3000. Login admin ada di `/login`.

Kalau `lib/schema.ts` berubah, jalankan `npm run db:generate`, lalu `npm run db:migrate`.

## Mengganti password admin

1. `npm run hash-password`, lalu ketik password barunya.
2. Simpan hasilnya sebagai `ADMIN_PASSWORD_HASH`, di `.env.local` atau di Vercel.
3. Jalankan ulang server, atau redeploy di Vercel.

Session lama tetap berlaku sampai 30 hari. Untuk mengeluarkan semua perangkat, ganti juga `SESSION_SECRET`.

## Deploy ke Vercel + Neon

1. Buat proyek di Neon, lalu salin connection string yang **pooled**.
2. Buat tabelnya dari komputermu. `DATABASE_URL` di terminal didahulukan dari `.env.local`:
   - bash: `DATABASE_URL="..." npm run db:migrate`
   - PowerShell: `$env:DATABASE_URL="..."; npm run db:migrate; Remove-Item Env:DATABASE_URL`
3. Push kode ke repo Git, lalu impor repo itu di Vercel.
4. Isi `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, dan `SESSION_SECRET` di Environment Variables. Pakai password dan secret yang berbeda dari yang untuk dev.
5. Deploy. Pilih region Vercel yang dekat dengan region Neon supaya cepat.
