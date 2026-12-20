<?php

namespace App\Policies;

use App\Models\CropActivity;
use App\Models\User;

class CropActivityPolicy
{
    public function view(User $user, CropActivity $cropActivity): bool
    {
        return $cropActivity->user_id === $user->id;
    }

    public function update(User $user, CropActivity $cropActivity): bool
    {
        return $cropActivity->user_id === $user->id;
    }

    public function delete(User $user, CropActivity $cropActivity): bool
    {
        return $cropActivity->user_id === $user->id;
    }
}
