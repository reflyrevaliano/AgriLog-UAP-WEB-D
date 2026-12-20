<?php

namespace App\Enums;

enum ActivityType: string
{
    case Tanam = 'tanam';
    case Siram = 'siram';
    case Pupuk = 'pupuk';
    case PengendalianHama = 'pengendalian_hama';
    case Panen = 'panen';
    case Pengamatan = 'pengamatan';

    public function label(): string
    {
        return match ($this) {
            self::Tanam => 'Penanaman',
            self::Siram => 'Penyiraman',
            self::Pupuk => 'Pemupukan',
            self::PengendalianHama => 'Pengendalian Hama',
            self::Panen => 'Panen',
            self::Pengamatan => 'Pengamatan',
        };
    }
}
