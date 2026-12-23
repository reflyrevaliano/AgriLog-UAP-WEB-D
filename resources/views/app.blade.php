<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>AgriLog — Manajemen Lahan & Jurnal Budidaya</title>
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%2315803d'/%3E%3Cpath d='M18 44c0-14 10-24 28-24-2 18-12 28-28 24zm0 0c5-7 11-12 18-15' fill='none' stroke='%23ffffff' stroke-width='4.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E">
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="min-h-screen font-sans antialiased text-slate-900">
    <div id="app" class="min-h-screen">
        <div class="flex min-h-screen items-center justify-center p-6">
            <div class="flex flex-col items-center gap-3 text-center">
                <div class="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-700"></div>
                <p class="text-sm font-medium text-slate-600">Memuat aplikasi AgriLog...</p>
            </div>
        </div>
    </div>

    <div id="modal-root"></div>
    <div id="toast-root" class="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:right-6 sm:bottom-6 sm:px-0"></div>
</body>
</html>
