<?php

use App\Http\Controllers\AdminTemplateController;
use App\Http\Controllers\GeneratorController;
use App\Http\Controllers\InvitationController;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Route;

// Halaman undangan utama (tetap dipertahankan dengan tema Keraton Joglo & aset lengkap)
Route::get('/', function () {
    $event = config('invitation');
    $themes = $event['themes'];
    $theme = array_key_exists($event['default_theme'], $themes) ? $event['default_theme'] : 'keraton';
    $date = Carbon::parse($event['start'])->setTimezone($event['timezone'])->locale('id')->translatedFormat('l, j F Y');

    return view('invitation', compact('event', 'themes', 'theme', 'date'));
})->name('invitation');

Route::view('/dashboard', 'dashboard')->name('dashboard');
Route::redirect('/dashboard.html', '/dashboard');

// =========================================================================
// FITUR 1: ADMIN TEMPLATE UNDANGAN (/admin) - DILINDUNGI PASSWORD .env
// =========================================================================
Route::get('/admin/login', [AdminTemplateController::class, 'showLogin'])->name('admin.login');
Route::post('/admin/login', [AdminTemplateController::class, 'login'])
    ->middleware('throttle:10,1')
    ->name('admin.login.submit');
Route::post('/admin/logout', [AdminTemplateController::class, 'logout'])->name('admin.logout');

Route::middleware('admin.auth')->prefix('admin')->name('admin.templates.')->group(function () {
    Route::get('/', [AdminTemplateController::class, 'index'])->name('index');
    Route::get('/templates/create', [AdminTemplateController::class, 'create'])->name('create');
    Route::post('/templates', [AdminTemplateController::class, 'store'])->name('store');
    Route::get('/templates/{slug}/edit', [AdminTemplateController::class, 'edit'])->name('edit');
    Route::put('/templates/{slug}', [AdminTemplateController::class, 'update'])->name('update');
    Route::delete('/templates/{slug}', [AdminTemplateController::class, 'destroy'])->name('destroy');
});

// =========================================================================
// FITUR 2: TAUTAN KHUSUS & DASHBOARD TAMU UNTUK USER (/tamu/{slug}, /dashboard/{slug}, /g/{slug})
// =========================================================================
Route::get('/tamu', function (\App\Services\TemplateStorageService $storage) {
    $first = $storage->all()[0] ?? null;

    if ($first === null) {
        return response()->view('404', [
            'message' => 'Belum ada template undangan yang tersedia.',
        ], 404);
    }

    return redirect()->route('guest.tamu', ['slug' => $first['slug']]);
})->name('guest.tamu.default');
Route::get('/tamu/{slug}', [GeneratorController::class, 'show'])->name('guest.tamu');
Route::get('/dashboard/{slug}', [GeneratorController::class, 'show'])->name('guest.dashboard');
Route::get('/g/{slug}', [GeneratorController::class, 'show'])->name('generator.show');

// =========================================================================
// FITUR 3: HALAMAN UNDANGAN TAMU (/u/{slug}) & UNDUH KALENDER (.ics)
// =========================================================================
Route::get('/u/{slug}', [InvitationController::class, 'show'])->name('invitation.template.show');
Route::get('/u/{slug}/calendar.ics', [InvitationController::class, 'downloadCalendar'])->name('invitation.template.ics');

// Fallback ramah untuk halaman yang tidak ditemukan
Route::fallback(fn () => response()->view('404', [], 404));
