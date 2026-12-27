# Ruang Foto

Photobooth berbasis browser dengan pilihan enam filter, delapan latar kamera (termasuk tirai cokelat, canvas artistik, dan motif kotak-kotak kamera), pemilih perangkat kamera, stiker aksesori foto, empat belas desain bingkai (termasuk Manga Burst, Kawaii Diary, Blue Scrapbook, Love Hearts, comic, Halloween, dan tema pink), hitung mundur tiga foto, dan unduhan photo strip. Pemisahan latar memakai MediaPipe Selfie Segmentation; kamera dan pemrosesan foto berjalan di perangkat pengguna dan foto tidak diunggah. Koneksi internet diperlukan untuk memuat library dan model saat pertama kali menggunakan latar virtual.

## Menjalankan

Buka `index.html` melalui server lokal atau hosting HTTPS. Akses kamera memerlukan secure context (HTTPS, atau `localhost`) dan izin kamera dari browser.

## Situs online

Repository ini dipublikasikan melalui GitHub Pages di [https://farhandsrynt.github.io/photoboth/](https://farhandsrynt.github.io/photoboth/). Pages mengambil file dari branch `main` pada folder root.

Tunggu deployment GitHub Pages selesai setelah perubahan diunggah. Buka situs melalui HTTPS dan izinkan akses kamera saat diminta browser.

Nyalakan kamera, pilih perangkat kamera jika diperlukan, pilih latar kamera dan filter, lalu tekan **Ambil 3 foto**. Setelah selesai, tambahkan satu atau beberapa stiker aksesori, kemudian pilih salah satu dari empat belas bingkai. Semua pilihan diterapkan ke preview dan unduhan photo strip.

Jika pemisahan subjek belum mendeteksi orang, preview sementara menampilkan video asli agar wajah tetap terlihat. Hadap kamera dengan pencahayaan yang cukup dan pastikan wajah serta badan masuk ke area kamera; latar virtual akan aktif otomatis saat subjek terbaca.
