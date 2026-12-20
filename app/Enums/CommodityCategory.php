<?php

namespace App\Enums;

enum CommodityCategory: string
{
    case Sayuran = 'sayuran';
    case Pangan = 'pangan';
    case Buah = 'buah';
    case Hortikultura = 'hortikultura';
    case Perkebunan = 'perkebunan';

    public function label(): string
    {
        return match ($this) {
            self::Sayuran => 'Sayuran',
            self::Pangan => 'Tanaman Pangan',
            self::Buah => 'Buah-buahan',
            self::Hortikultura => 'Hortikultura',
            self::Perkebunan => 'Perkebunan',
        };
    }
}
