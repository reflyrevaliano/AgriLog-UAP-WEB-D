<?php

namespace App\Enums;

enum PlotStatus: string
{
    case Persiapan = 'persiapan';
    case Aktif = 'aktif';
    case SiapPanen = 'siap_panen';
    case Istirahat = 'istirahat';

    public function label(): string
    {
        return match ($this) {
            self::Persiapan => 'Persiapan Lahan',
            self::Aktif => 'Aktif Tumbuh',
            self::SiapPanen => 'Siap Panen',
            self::Istirahat => 'Masa Istirahat',
        };
    }
}
