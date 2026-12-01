<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Middleware sederhana untuk melindungi halaman /admin
 * menggunakan sesi hasil verifikasi ADMIN_PASSWORD dari .env.
 */
class AdminPasswordMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $configuredPassword = (string) config('invitation.admin_password', '');

        // Tolak akses jika password belum dikonfigurasi atau sesi belum terautentikasi
        if ($configuredPassword === '' || $request->session()->get('admin_authenticated') !== true) {
            return redirect()
                ->route('admin.login')
                ->with('error', 'Silakan masukkan password admin terlebih dahulu.');
        }

        return $next($request);
    }
}
