<?php

namespace App\Enums;

enum SoilType: string
{
    case Alluvial = 'alluvial';
    case Latosol = 'latosol';
    case Andosol = 'andosol';
    case Regosol = 'regosol';
    case Hidroponik = 'hidroponik';
    case Lainnya = 'lainnya';

    public function label(): string
    {
        return match ($this) {
            self::Alluvial => 'Alluvial',
            self::Latosol => 'Latosol',
            self::Andosol => 'Andosol',
            self::Regosol => 'Regosol',
            self::Hidroponik => 'Media Hidroponik',
            self::Lainnya => 'Lainnya',
        };
    }
}
