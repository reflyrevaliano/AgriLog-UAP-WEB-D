import { apiRequest, setAuthToken } from '../api/client.js';
import { escapeHtml } from '../utils/formatters.js';
import { applyFormErrors, clearFormErrors, setButtonLoading, showToast } from '../utils/ui.js';

export function renderAuthView(container, onAuthenticated) {
    let mode = 'login';

    const render = () => {
        const isLogin = mode === 'login';

        container.innerHTML = `
            <div class="flex min-h-screen flex-col lg:flex-row">
                <div class="relative flex flex-col justify-between bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 p-8 text-white lg:w-[44%] lg:p-12">
                    <div>
                        <div class="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-100 ring-1 ring-white/15">
                            <span class="h-2 w-2 rounded-full bg-emerald-400"></span>
                            SMART AGRICULTURE WORKSPACE
                        </div>
                        <h1 class="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">AgriLog</h1>
                        <p class="mt-3 max-w-md text-sm leading-relaxed text-emerald-100/85 sm:text-base">
                            Sistem Manajemen Lahan &amp; Jurnal Budidaya Pertanian berbasis Laravel RESTful API dan integrasi cuaca lapangan secara asinkron.
                        </p>
                    </div>

                    <div class="my-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                        <div class="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10 backdrop-blur-sm">
                            <p class="text-xs font-semibold uppercase tracking-wider text-emerald-300">Pantau Lahan &amp; Cuaca</p>
                            <p class="mt-1 text-sm text-emerald-50/90">Kelola blok tanam, komoditas, serta prakiraan cuaca Open-Meteo per koordinat lahan.</p>
                        </div>
                        <div class="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10 backdrop-blur-sm">
                            <p class="text-xs font-semibold uppercase tracking-wider text-emerald-300">Jurnal &amp; Biaya Budidaya</p>
                            <p class="mt-1 text-sm text-emerald-50/90">Catat jadwal siram, pemupukan, pengendalian hama, biaya, hingga hasil panen real-time.</p>
                        </div>
                    </div>

                    <p class="text-xs text-emerald-200/70">Project UAS Pemrograman Web • Laravel 13 + Sanctum + Fetch API</p>
                </div>

                <div class="flex flex-1 items-center justify-center bg-[#f4f7f4] p-6 sm:p-10">
                    <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <div class="flex rounded-xl bg-slate-100 p-1">
                            <button type="button" data-auth-tab="login" class="flex-1 rounded-lg py-2 text-sm font-semibold transition ${isLogin ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
                                Masuk
                            </button>
                            <button type="button" data-auth-tab="register" class="flex-1 rounded-lg py-2 text-sm font-semibold transition ${!isLogin ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
                                Daftar Akun
                            </button>
                        </div>

                        <div class="mt-6">
                            <h2 class="text-xl font-bold text-slate-900">${isLogin ? 'Masuk ke Kebun Anda' : 'Buat Akun AgriLog Baru'}</h2>
                            <p class="mt-1 text-sm text-slate-500">
                                ${isLogin ? 'Gunakan akun terdaftar atau coba cepat dengan akun demo di bawah.' : 'Lengkapi data diri dan nama kebun Anda untuk mulai mencatat lahan.'}
                            </p>
                        </div>

                        <form id="auth-form" class="mt-5 space-y-4" novalidate>
                            <div data-form-error-summary class="hidden rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"></div>

                            ${!isLogin ? `
                                <div>
                                    <label class="mb-1.5 block text-xs font-semibold text-slate-700" for="auth-name">Nama Lengkap</label>
                                    <input id="auth-name" name="name" type="text" class="ag-input" placeholder="Contoh: Revaliano" autocomplete="name">
                                    <p data-field-error="name" class="mt-1 hidden text-xs text-rose-600"></p>
                                </div>
                                <div>
                                    <label class="mb-1.5 block text-xs font-semibold text-slate-700" for="auth-farm">Nama Kebun / Usaha Tani <span class="font-normal text-slate-400">(opsional)</span></label>
                                    <input id="auth-farm" name="farm_name" type="text" class="ag-input" placeholder="Contoh: Kebun Nusantara Malang">
                                    <p data-field-error="farm_name" class="mt-1 hidden text-xs text-rose-600"></p>
                                </div>
                            ` : ''}

                            <div>
                                <label class="mb-1.5 block text-xs font-semibold text-slate-700" for="auth-email">Alamat Email</label>
                                <input id="auth-email" name="email" type="email" class="ag-input" placeholder="nama@agrilog.test" autocomplete="email">
                                <p data-field-error="email" class="mt-1 hidden text-xs text-rose-600"></p>
                            </div>

                            <div>
                                <label class="mb-1.5 block text-xs font-semibold text-slate-700" for="auth-password">Password</label>
                                <input id="auth-password" name="password" type="password" class="ag-input" placeholder="Minimal 8 karakter" autocomplete="${isLogin ? 'current-password' : 'new-password'}">
                                <p data-field-error="password" class="mt-1 hidden text-xs text-rose-600"></p>
                            </div>

                            ${!isLogin ? `
                                <div>
                                    <label class="mb-1.5 block text-xs font-semibold text-slate-700" for="auth-password-confirm">Konfirmasi Password</label>
                                    <input id="auth-password-confirm" name="password_confirmation" type="password" class="ag-input" placeholder="Ulangi password" autocomplete="new-password">
                                    <p data-field-error="password_confirmation" class="mt-1 hidden text-xs text-rose-600"></p>
                                </div>
                            ` : ''}

                            <button type="submit" id="auth-submit-btn" class="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800">
                                ${isLogin ? 'Masuk Sekarang' : 'Daftar &amp; Masuk'}
                            </button>
                        </form>

                        ${isLogin ? `
                            <div class="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                                <p class="text-xs font-semibold text-emerald-900">Akun Uji Cepat (Seeder):</p>
                                <div class="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    <button type="button" data-demo-email="revaliano@agrilog.test" data-demo-password="password123" class="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-left text-xs transition hover:border-emerald-400 hover:bg-emerald-50">
                                        <span class="block font-semibold text-slate-900">Revaliano (Utama)</span>
                                        <span class="block truncate text-[11px] text-slate-500">revaliano@agrilog.test</span>
                                    </button>
                                    <button type="button" data-demo-email="siti@agrilog.test" data-demo-password="password123" class="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-left text-xs transition hover:border-emerald-400 hover:bg-emerald-50">
                                        <span class="block font-semibold text-slate-900">Siti Rahma (Uji Isolasi)</span>
                                        <span class="block truncate text-[11px] text-slate-500">siti@agrilog.test</span>
                                    </button>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;

        container.querySelectorAll('[data-auth-tab]').forEach((btn) => {
            btn.addEventListener('click', () => {
                mode = btn.dataset.authTab;
                render();
            });
        });

        container.querySelectorAll('[data-demo-email]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const emailInput = container.querySelector('#auth-email');
                const passwordInput = container.querySelector('#auth-password');
                if (emailInput && passwordInput) {
                    emailInput.value = btn.dataset.demoEmail || '';
                    passwordInput.value = btn.dataset.demoPassword || '';
                    clearFormErrors(container.querySelector('#auth-form'));
                }
            });
        });

        const form = container.querySelector('#auth-form');
        form?.addEventListener('submit', async (event) => {
            event.preventDefault();
            clearFormErrors(form);

            const submitBtn = container.querySelector('#auth-submit-btn');
            setButtonLoading(submitBtn, true, isLogin ? 'Memproses login...' : 'Mendaftarkan akun...');

            const formData = new FormData(form);
            const payload = Object.fromEntries(formData.entries());

            try {
                const endpoint = isLogin ? '/auth/login' : '/auth/register';
                const res = await apiRequest(endpoint, {
                    method: 'POST',
                    body: payload,
                    skipAuthHandler: true,
                });

                setAuthToken(res.data.token);
                showToast(`Selamat datang, ${escapeHtml(res.data.user.name)}!`, 'success');
                onAuthenticated(res.data.user);
            } catch (error) {
                applyFormErrors(form, error);
                showToast(error.message || 'Autentikasi gagal.', 'error');
            } finally {
                setButtonLoading(submitBtn, false);
            }
        });
    };

    render();
}
