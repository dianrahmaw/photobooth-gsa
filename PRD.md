PRD: Web Photobooth Event GSA
1. Ringkasan Produk
Web photobooth berbasis browser yang dirancang khusus untuk event Google Student Ambassador (GSA). Peserta dapat langsung mengakses web melalui HP masing-masing tanpa perlu install aplikasi, mengambil foto dengan pilihan frame dan filter, lalu menyimpannya lewat download langsung atau QR Code.
• Tujuan Utama: Meningkatkan engagement peserta event dan mempermudah mereka membagikan momen ke media sosial dengan branding event GSA yang seragam.
• Platform: Mobile-first web app (diakses via browser Chrome/Safari di HP peserta).
• Deployment: HTTPS wajib (rekomendasi: Vercel).
2. Target Pengguna & Alur Penggunaan (User Flow)
Target Pengguna: Peserta event GSA yang menggunakan smartphone masing-masing (Android & iOS).
Alur Utama:
1. Peserta scan QR link event / buka URL web photobooth.
2. Halaman Landing tampil singkat dengan tombol "Mulai Foto".
3. Browser meminta izin akses kamera (Camera Permission).
4. Peserta masuk ke halaman Kamera:
• Memilih Layout (1 foto penuh atau strip 3–4 foto).
• Memilih Frame khusus GSA.
• Memilih Filter warna secara real-time.
• Menekan tombol Capture -> Countdown (3 detik) -> Efek flash -> Foto tersimpan sementara di Canvas.
5. Peserta masuk ke halaman Preview & Export:
• Melihat hasil gabungan (foto + filter + frame).
• Opsi Ulangi (Retake) jika kurang puas.
• Opsi Download Langsung (simpan ke HP).
• Opsi Tampilkan QR Code (untuk share/download dari HP lain).
3. Spesifikasi Fitur
A. Halaman Landing
• Logo & nama event GSA (bisa diganti sesuai kebutuhan acara).
• Tombol CTA utama: "Mulai Photobooth".
• Panduan singkat 1 baris: "Izinkan akses kamera untuk mulai berfoto".
B. Halaman Kamera (Core)
• Live Camera Feed: Menggunakan WebRTC (navigator.mediaDevices.getUserMedia).
• Kontrol Kamera:
• Flip / Mirror Toggle: Default aktif untuk kamera depan agar hasil preview terasa natural.
• Switch Camera: Berpindah antara kamera depan (user) dan belakang (environment).
• Countdown & Flash:
• Pilihan timer: 3s (default) atau 5s.
• Efek layar berkedip putih (flash overlay) dan animasi angka countdown saat mengambil foto.
• Pilihan Layout:
• Single Photo: 1 kali jepret (rasio 4:5 atau 9:16).
• Photo Strip: 3 atau 4 kali jepret berurutan otomatis dengan jeda countdown di setiap foto.
• Pilihan Frame (Overlay PNG):
• Minimal 3–5 pilihan frame bertema GSA (PNG transparan dengan area foto berlubang).
• Ditampilkan dalam bentuk horizontal scrollable thumbnail di bagian bawah layar.
• Filter Warna (Real-Time):
• Menggunakan CSS/Canvas filter agar ringan di HP:
1. Normal (tanpa filter)
2. B&W (grayscale)
3. Warm (sepia lembut / kontras hangat)
4. Cool (tone kebiruan bersih)
5. Bright (sedikit meningkatkan brightness & saturation)
C. Halaman Preview & Export
• Canvas Rendering: Menggabungkan foto, efek filter, dan frame PNG transparan menjadi satu gambar utuh beresolusi tinggi (format PNG/JPEG).
• Download Langsung:
• Tombol "Simpan Foto" memicu download file otomatis.
• Fallback iOS Safari: Tampilkan gambar hasil akhir dengan instruksi kecil "Tekan tahan gambar lalu pilih Simpan ke Foto" karena sebagian versi Safari memblokir auto-download.
• QR Code Share/Download:
• Tombol "Buat QR Code" mengunggah hasil gambar sementara ke cloud storage (Firebase Storage / Cloudinary).
• Menghasilkan QR Code unik dari URL gambar tersebut agar bisa di-scan peserta lain/teman di sebelah untuk langsung download foto yang sama.
• Tombol Retake: Kembali ke layar kamera tanpa kehilangan pilihan frame & filter terakhir.
4. Kebutuhan Non-Fungsional & Teknis
• Wajib HTTPS: Akses kamera di browser akan ditolak jika berjalan di http://.
• Mobile-First & Responsif: Seluruh tombol utama harus mudah dijangkau satu tangan pada layar HP (360px–430px).
• Performa Ringan: Semua proses rendering foto, filter, dan frame dilakukan di sisi client (HTML5 Canvas). Upload ke server hanya terjadi jika peserta menekan tombol QR Code.
• Privasi & Storage: Foto yang diunggah untuk QR Code disarankan diberi penamaan unik (UUID) dan opsional dihapus otomatis setelah event selesai (misal 24–72 jam) untuk menghemat kuota gratis.
• Browser Support: Kompatibel dengan Android Chrome dan iOS Safari (gunakan atribut playsInline dan muted pada elemen <video> agar iPhone tidak membuka mode fullscreen otomatis).
5. Rekomendasi Tech Stack
• Frontend: React + Vite + Tailwind CSS (atau HTML/CSS/JS murni).
• Image Processing: HTML5 Canvas API.
• QR Generator: qrcode.react atau qrcode (npm).
• Cloud Storage (untuk fitur QR): Cloudinary (unsigned upload preset) atau Firebase Storage.
• Hosting: Vercel.