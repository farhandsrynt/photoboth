# Ruang Foto

Photobooth berbasis browser dengan pilihan enam filter, enam latar kamera virtual, empat belas desain bingkai (termasuk Manga Burst, Kawaii Diary, Blue Scrapbook, Love Hearts, comic, Halloween, dan tema pink), hitung mundur tiga foto, dan unduhan photo strip. Pemisahan latar memakai MediaPipe Selfie Segmentation; kamera dan pemrosesan foto berjalan di perangkat pengguna dan foto tidak diunggah. Koneksi internet diperlukan untuk memuat library dan model saat pertama kali menggunakan latar virtual.

## Menjalankan

Buka `index.html` melalui server lokal atau hosting HTTPS. Akses kamera memerlukan secure context (HTTPS, atau `localhost`) dan izin kamera dari browser.

## Situs online

Repository ini dipublikasikan melalui GitHub Pages di [https://farhandsrynt.github.io/photoboth/](https://farhandsrynt.github.io/photoboth/). Pages mengambil file dari branch `main` pada folder root.

Tunggu deployment GitHub Pages selesai setelah perubahan diunggah. Buka situs melalui HTTPS dan izinkan akses kamera saat diminta browser.

Nyalakan kamera, pilih salah satu latar kamera (Pink studio, Sunset, Starlight, Comic, Matcha, atau Latar asli) dan filter, lalu tekan **Ambil 3 foto**. Setelah selesai, pilih salah satu dari empat belas bingkai untuk menerapkan desainnya pada hasil dan unduhan photo strip.

Jika pemisahan subjek belum mendeteksi orang, preview sementara menampilkan video asli agar wajah tetap terlihat. Hadap kamera dengan pencahayaan yang cukup dan pastikan wajah serta badan masuk ke area kamera; latar virtual akan aktif otomatis saat subjek terbaca.
