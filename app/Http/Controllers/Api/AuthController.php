<?php

namespace App\Http\Controllers\Api;

use App\Http\Concerns\RespondsWithJson;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Auth\LoginRequest;
use App\Http\Requests\Api\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    use RespondsWithJson;

    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = User::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'farm_name' => $validated['farm_name'] ?? null,
            'password' => $validated['password'],
        ]);

        $token = $user->createToken('agrilog-api')->plainTextToken;

        return $this->successResponse(
            [
                'user' => (new UserResource($user))->resolve($request),
                'token' => $token,
            ],
            'Registrasi akun berhasil.',
            201,
        );
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = User::query()->where('email', $validated['email'])->first();

        if ($user === null || ! Hash::check($validated['password'], $user->password)) {
            return $this->errorResponse(
                'Email atau password yang Anda masukkan salah.',
                422,
                ['email' => ['Email atau password yang Anda masukkan salah.']],
            );
        }

        $token = $user->createToken('agrilog-api')->plainTextToken;

        return $this->successResponse(
            [
                'user' => (new UserResource($user))->resolve($request),
                'token' => $token,
            ],
            'Login berhasil.',
        );
    }

    public function me(Request $request): JsonResponse
    {
        return $this->successResponse(
            new UserResource($request->user()),
            'Profil pengguna berhasil diambil.',
        );
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return $this->successResponse(null, 'Logout berhasil.');
    }
}
