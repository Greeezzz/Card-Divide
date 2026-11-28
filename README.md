# DIVIDE & SORT

Game web multiplayer bertema **Divide and Conquer** dengan mekanik *social deduction*, dibangun dengan **React + Vite + TypeScript + Tailwind CSS + Convex**.

## Menjalankan Secara Lokal

1. Install dependency:
   ```bash
   npm install
   ```
2. Hubungkan dan jalankan backend Convex (akan membuka browser untuk login pertama kali dan membuat `.env.local` berisi `VITE_CONVEX_URL`):
   ```bash
   npx convex dev
   ```
3. Di terminal lain, jalankan frontend Vite:
   ```bash
   npm run dev
   ```
4. Untuk simulasi beberapa pemain sekaligus di komputer yang sama, buka beberapa tab browser (identitas tiap tab disimpan di `sessionStorage`).

## Deploy ke Vercel

1. Push repo ini ke GitHub.
2. Buat project baru di Vercel yang mengarah ke repo tersebut.
3. Di dashboard Convex (`Settings -> Deploy Key`), buat **Production Deploy Key**, lalu masukkan ke **Environment Variables** Vercel sebagai `CONVEX_DEPLOY_KEY`.
4. Set **Build Command** di Vercel menjadi:
   ```bash
   npx convex deploy --cmd 'npm run build'
   ```
5. Deploy! Convex otomatis membangun backend production dan menyuntikkan `VITE_CONVEX_URL` saat build Vite.
