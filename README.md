# Undangan Laravel

Aplikasi Laravel 12 dengan Blade dan enam tema. Gunakan PHP 8.2 atau lebih baru dan Composer.

## Menjalankan

Di folder yang memuat artisan, jalankan perintah berikut melalui PowerShell.

~~~powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan serve
~~~

Buka http://localhost:8000. Halaman undangan menggunakan penyimpanan sesi berbasis berkas. Bootstrap, ikon, dan sebagian font dimuat melalui CDN. Pada hosting, gunakan HTTPS dan arahkan document root ke folder public.

## Mengubah undangan

Edit config/invitation.php untuk nama pasangan, tanggal mulai dan selesai, zona waktu, serta alamat. Edit resources/views/invitation.blade.php untuk biodata masing-masing mempelai, rincian jam akad dan resepsi, tautan peta, cerita, serta informasi hadiah. Foto dan musik berada di public/assets.

Pilih tema di sampul, lalu salin URL untuk membagikannya. Contoh tautan adalah /?tema=senja&to=Ibu%20Sari. Atur INVITATION_THEME di .env untuk menentukan pilihan awal. Nilai yang tersedia adalah klasik, botani, mawar, senja, mutiara, dan malam.

## Ucapan dan dashboard

Fitur ucapan dan konfirmasi kehadiran menggunakan backend API yang kompatibel dengan proyek asal. Isi INVITATION_API_URL dan INVITATION_API_KEY (kunci akses tamu) di .env untuk mengaktifkan formulir. Dashboard tersedia melalui /dashboard dan login menggunakan kredensial backend tersebut.
