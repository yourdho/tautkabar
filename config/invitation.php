<?php

return [
    'couple' => 'Wahyu & Riski',
    'start' => '2027-12-12T10:00:00+07:00',
    'end' => '2027-12-12T11:00:00+07:00',
    'timezone' => 'Asia/Jakarta',
    'address' => 'RT 10 RW 02, Desa Pajerukan, Kec. Kalibagor, Kab. Banyumas, Jawa Tengah 53191.',
    'default_theme' => env('INVITATION_THEME', 'keraton'),
    'admin_password' => env('ADMIN_PASSWORD', ''),
    'api_url' => env('INVITATION_API_URL'),
    'api_key' => env('INVITATION_API_KEY'),
    'themes' => [
        'keraton' => 'Keraton Joglo',
        'klasik' => 'Klasik',
        'botani' => 'Botani',
        'mawar' => 'Mawar',
        'senja' => 'Senja',
        'mutiara' => 'Mutiara',
        'malam' => 'Malam Emas',
    ],
];
