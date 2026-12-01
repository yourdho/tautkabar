<?php

namespace App\Http\Controllers;

use App\Services\TemplateStorageService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;
use Illuminate\View\View;

/**
 * Controller halaman undangan publik untuk tamu (/u/{slug})
 * menggunakan tampilan undangan penuh (Keraton Joglo, animasi, video, galeri, musik)
 * dengan data dinamis dari file JSON template serta unduhan kalender (.ics).
 */
class InvitationController
{
    public function __construct(
        private readonly TemplateStorageService $storage
    ) {}

    /**
     * Menampilkan halaman undangan lengkap sesuai template JSON dan query ?to=nama.
     */
    public function show(Request $request, string $slug): View|Response
    {
        $template = $this->storage->find($slug);

        if ($template === null) {
            return response()->view('404', [
                'message' => 'Undangan yang Anda cari tidak ditemukan atau sudah tidak tersedia.',
            ], 404);
        }

        // Ambil dan bersihkan nama tamu dari query string (output di-escape oleh Blade {{ }})
        $rawGuest = $request->query('to', '');
        $guestName = is_string($rawGuest)
            ? trim((string) preg_replace('/[\r\n\t\x00-\x1F\x7F]+/u', ' ', $rawGuest))
            : '';
        $guestName = mb_substr((string) preg_replace('/\s{2,}/u', ' ', $guestName), 0, 120);

        if ($guestName === '') {
            $guestName = 'Tamu Undangan';
        }

        $baseConfig = config('invitation');
        $themes = $baseConfig['themes'];
        $theme = array_key_exists($baseConfig['default_theme'], $themes)
            ? $baseConfig['default_theme']
            : 'keraton';

        $timezone = (string) ($baseConfig['timezone'] ?? 'Asia/Jakarta');
        $startAt = $this->parseEventDateTime($template['event_date'], $template['event_time'], $timezone);
        $endAt = $this->resolveEndDateTime($template['event_date'], (string) ($template['event_end_time'] ?? ''), $startAt, $timezone);
        $date = $startAt->copy()->locale('id')->translatedFormat('l, j F Y');

        [$coverUrl, $coverIsExternal] = $this->resolveCoverUrl((string) ($template['cover_image'] ?? ''));

        $timeLabel = 'Pukul '.str_replace(':', '.', $startAt->format('H:i')).' WIB';
        if (trim((string) ($template['event_end_time'] ?? '')) !== '') {
            $timeLabel .= ' - '.str_replace(':', '.', $endAt->format('H:i')).' WIB';
        } else {
            $timeLabel .= ' - Selesai';
        }

        $event = array_merge($baseConfig, [
            'slug' => $template['slug'],
            'couple' => $template['title'],
            'start' => $startAt->toIso8601String(),
            'end' => $endAt->toIso8601String(),
            'location' => $template['location'],
            'address' => $template['address'],
            'maps_url' => $template['maps_url'],
            'cover_image' => $coverUrl,
            'cover_is_external' => $coverIsExternal,
            'opening_message' => $template['opening_message'],
            'event_time_label' => $timeLabel,
            'ics_url' => route('invitation.template.ics', ['slug' => $template['slug']]),
            'canonical_url' => url('/u/'.$template['slug']),
        ]);

        return view('invitation', compact('event', 'themes', 'theme', 'date', 'guestName'));
    }

    /**
     * Menghasilkan dan mengunduh file kalender standar RFC 5545 (.ics).
     */
    public function downloadCalendar(string $slug): Response
    {
        $template = $this->storage->find($slug);

        if ($template === null) {
            return response()->view('404', [
                'message' => 'Template undangan tidak ditemukan.',
            ], 404);
        }

        $timezone = (string) config('invitation.timezone', 'Asia/Jakarta');
        $start = $this->parseEventDateTime($template['event_date'], $template['event_time'], $timezone);
        $end = $this->resolveEndDateTime($template['event_date'], (string) ($template['event_end_time'] ?? ''), $start, $timezone);

        $uid = $template['slug'].'@'.(parse_url(url('/'), PHP_URL_HOST) ?: 'localhost');
        $stamp = Carbon::now('UTC')->format('Ymd\THis\Z');
        $dtStart = $start->copy()->setTimezone('UTC')->format('Ymd\THis\Z');
        $dtEnd = $end->copy()->setTimezone('UTC')->format('Ymd\THis\Z');

        $summary = $this->escapeIcs('Undangan: '.$template['title']);
        $locationText = trim($template['location'].($template['address'] !== '' ? ', '.$template['address'] : ''));
        $location = $this->escapeIcs($locationText);
        $descriptionLines = [
            $template['opening_message'],
            'Lokasi: '.$locationText,
            'Peta: '.$template['maps_url'],
            'Undangan: '.url('/u/'.$template['slug']),
        ];
        $description = $this->escapeIcs(implode("\n", array_filter($descriptionLines)));

        $ics = implode("\r\n", [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Undangan Digital//Keraton Joglo//ID',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            'BEGIN:VEVENT',
            'UID:'.$uid,
            'DTSTAMP:'.$stamp,
            'DTSTART:'.$dtStart,
            'DTEND:'.$dtEnd,
            'SUMMARY:'.$summary,
            'LOCATION:'.$location,
            'DESCRIPTION:'.$description,
            'END:VEVENT',
            'END:VCALENDAR',
            '',
        ]);

        return response($ics, 200, [
            'Content-Type' => 'text/calendar; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="undangan-'.$template['slug'].'.ics"',
            'Cache-Control' => 'no-store, max-age=0',
        ]);
    }

    /**
     * Mem-parsing tanggal & jam mulai acara secara aman.
     */
    private function parseEventDateTime(string $date, string $time, string $timezone): Carbon
    {
        $cleanDate = trim($date) !== '' ? trim($date) : Carbon::now($timezone)->format('Y-m-d');
        $cleanTime = trim($time) !== '' ? trim($time) : '10:00';

        try {
            return Carbon::createFromFormat('Y-m-d H:i', "{$cleanDate} {$cleanTime}", $timezone);
        } catch (\Throwable) {
            return Carbon::parse($cleanDate, $timezone)->setTime(10, 0);
        }
    }

    /**
     * Menentukan jam selesai acara (default +2 jam jika kosong atau tidak lebih besar dari waktu mulai).
     */
    private function resolveEndDateTime(string $date, string $endTime, Carbon $start, string $timezone): Carbon
    {
        $cleanEnd = trim($endTime);
        if ($cleanEnd === '') {
            return $start->copy()->addHours(2);
        }

        $end = $this->parseEventDateTime($date, $cleanEnd, $timezone);

        return $end->lessThanOrEqualTo($start) ? $start->copy()->addHours(2) : $end;
    }

    /**
     * Memastikan URL foto cover aman dan menandai apakah berasal dari domain eksternal.
     *
     * @return array{0: string, 1: bool}
     */
    private function resolveCoverUrl(string $cover): array
    {
        $trimmed = trim($cover);

        if ($trimmed === '') {
            return [asset('assets/images/couple-cover.jpg'), false];
        }

        if (str_starts_with($trimmed, '/assets/') && ! str_contains($trimmed, '..')) {
            return [url($trimmed), false];
        }

        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
        if (filter_var($trimmed, FILTER_VALIDATE_URL) && in_array($scheme, ['http', 'https'], true)) {
            $appHost = strtolower((string) parse_url(url('/'), PHP_URL_HOST));
            $coverHost = strtolower((string) parse_url($trimmed, PHP_URL_HOST));

            return [$trimmed, $coverHost !== '' && $coverHost !== $appHost];
        }

        return [asset('assets/images/couple-cover.jpg'), false];
    }

    /**
     * Escape karakter khusus sesuai standar RFC 5545 (.ics).
     */
    private function escapeIcs(string $text): string
    {
        $normalized = str_replace(["\r\n", "\r"], "\n", $text);

        return str_replace(
            ['\\', ';', ',', "\n"],
            ['\\\\', '\;', '\,', '\n'],
            $normalized
        );
    }
}
