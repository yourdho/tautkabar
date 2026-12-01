<?php

namespace App\Http\Controllers;

use App\Services\TemplateStorageService;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;
use Illuminate\View\View;

/**
 * Controller halaman generator link tamu publik (/g/{slug}).
 * Proses generate link per tamu berjalan sepenuhnya di browser dengan JavaScript.
 */
class GeneratorController
{
    public function __construct(
        private readonly TemplateStorageService $storage
    ) {}

    /**
     * Menampilkan form generator link untuk template berdasarkan slug.
     */
    public function show(string $slug): View|Response
    {
        $template = $this->storage->find($slug);

        if ($template === null) {
            return response()->view('404', [
                'message' => 'Template undangan tidak ditemukan. Pastikan link generator yang Anda buka sudah benar.',
            ], 404);
        }

        $formattedDate = $template['event_date'] !== ''
            ? Carbon::parse($template['event_date'], (string) config('invitation.timezone', 'Asia/Jakarta'))
                ->locale('id')
                ->translatedFormat('l, j F Y')
            : '';

        return view('generator', [
            'template' => $template,
            'formattedDate' => $formattedDate,
            'invitationBaseUrl' => url('/u/'.$template['slug']),
            'maxRows' => 500,
        ]);
    }
}
