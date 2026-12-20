<?php

namespace App\Enums;

enum ActivityStatus: string
{
    case Terjadwal = 'terjadwal';
    case Selesai = 'selesai';

    public function label(): string
    {
        return match ($this) {
            self::Terjadwal => 'Terjadwal',
            self::Selesai => 'Selesai',
        };
    }
}
