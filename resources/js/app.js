import { apiRequest, clearAuthToken, getAuthToken, setUnauthorizedHandler } from './api/client.js';
import { escapeHtml } from './utils/formatters.js';
import { closeModal, showToast } from './utils/ui.js';
import { renderActivitiesView } from './views/activitiesView.js';
import { renderAuthView } from './views/authView.js';
import { renderCommoditiesView } from './views/commoditiesView.js';
import { renderDashboardView } from './views/dashboardView.js';
import { renderPlotsView } from './views/plotsView.js';

const NAV_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { key: 'plots', label: 'Lahan Tanam', icon: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7' },
    { key: 'activities', label: 'Jurnal Aktivitas', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
    { key: 'commodities', label: 'Komoditas', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
];

const appRoot = document.getElementById('app');

let currentUser = null;
let currentPage = 'dashboard';
let mobileMenuOpen = false;

function renderLayoutShell() {
    appRoot.innerHTML = `
        <div class="min-h-screen bg-[#f4f7f4] lg:flex">
            <aside class="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-white lg:flex">
                <div>
                    <div class="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
                        <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M5 21c0-8 5-14 14-14-1 9-6 14-14 14zm0 0c3-4 6-7 10-9"/>
                            </svg>
                        </div>
                        <div>
                            <h1 class="text-base font-bold tracking-tight text-slate-900">AgriLog</h1>
                            <p class="text-[11px] font-medium text-emerald-700">Jurnal Pertanian</p>
                        </div>
                    </div>

                    <nav class="space-y-1 p-4" id="desktop-nav"></nav>
                </div>

                <div class="border-t border-slate-100 p-4">
                    <div class="rounded-xl bg-slate-50 p-3">
                        <p class="truncate text-sm font-semibold text-slate-900">${escapeHtml(currentUser?.name || '')}</p>
                        <p class="truncate text-xs text-slate-500">${escapeHtml(currentUser?.farm_name || currentUser?.email || '')}</p>
                        <button type="button" data-logout-btn class="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700">
                            Keluar Akun
                        </button>
                    </div>
                </div>
            </aside>

            <div class="flex min-w-0 flex-1 flex-col">
                <header class="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs lg:hidden">
                    <div class="flex items-center gap-2.5">
                        <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white">
                            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M5 21c0-8 5-14 14-14-1 9-6 14-14 14z"/>
                            </svg>
                        </div>
                        <span class="text-sm font-bold text-slate-900">AgriLog</span>
                    </div>
                    <button type="button" id="mobile-menu-toggle" class="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50" aria-label="Buka menu">
                        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
                        </svg>
                    </button>
                </header>

                <div id="mobile-drawer" class="${mobileMenuOpen ? 'block' : 'hidden'} border-b border-slate-200 bg-white p-4 lg:hidden">
                    <nav class="space-y-1" id="mobile-nav"></nav>
                    <div class="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                        <div class="min-w-0">
                            <p class="truncate text-xs font-semibold text-slate-900">${escapeHtml(currentUser?.name || '')}</p>
                            <p class="truncate text-[11px] text-slate-500">${escapeHtml(currentUser?.email || '')}</p>
                        </div>
                        <button type="button" data-logout-btn class="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700">Keluar</button>
                    </div>
                </div>

                <main id="main-content" class="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8"></main>
            </div>
        </div>
    `;

    updateNavHighlight();

    appRoot.querySelector('#mobile-menu-toggle')?.addEventListener('click', () => {
        mobileMenuOpen = !mobileMenuOpen;
        const drawer = appRoot.querySelector('#mobile-drawer');
        drawer?.classList.toggle('hidden', !mobileMenuOpen);
    });

    appRoot.querySelectorAll('[data-logout-btn]').forEach((btn) => {
        btn.addEventListener('click', handleLogout);
    });
}

function updateNavHighlight() {
    const buildLinks = () => NAV_ITEMS.map((item) => {
        const isActive = currentPage === item.key;
        const cls = isActive
            ? 'bg-emerald-50 text-emerald-800 font-semibold'
            : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-900';

        return `
            <button type="button" data-nav-key="${item.key}" class="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${cls}">
                <svg class="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                    <path stroke-linecap="round" stroke-linejoin="round" d="${item.icon}"/>
                </svg>
                <span>${escapeHtml(item.label)}</span>
            </button>
        `;
    }).join('');

    const desktopNav = appRoot.querySelector('#desktop-nav');
    const mobileNav = appRoot.querySelector('#mobile-nav');
    if (desktopNav) {
        desktopNav.innerHTML = buildLinks();
    }
    if (mobileNav) {
        mobileNav.innerHTML = buildLinks();
    }

    appRoot.querySelectorAll('[data-nav-key]').forEach((btn) => {
        btn.addEventListener('click', () => {
            mobileMenuOpen = false;
            appRoot.querySelector('#mobile-drawer')?.classList.add('hidden');
            navigateTo(btn.dataset.navKey);
        });
    });
}

async function navigateTo(page, actionOptions = null) {
    currentPage = page;
    updateNavHighlight();

    const mainContent = appRoot.querySelector('#main-content');
    if (!mainContent) {
        return;
    }

    if (page === 'dashboard') {
        await renderDashboardView(mainContent, {
            onNavigate: (target) => navigateTo(target),
        });
    } else if (page === 'plots') {
        await renderPlotsView(mainContent, {
            initialAction: actionOptions,
            onQuickCreateActivity: (plotId) => navigateTo('activities', { type: 'create', plotId, filterPlotId: plotId }),
        });
    } else if (page === 'activities') {
        await renderActivitiesView(mainContent, {
            initialAction: actionOptions,
        });
    } else if (page === 'commodities') {
        await renderCommoditiesView(mainContent, {
            onUseCommodity: (commodityId) => navigateTo('plots', { type: 'create', commodityId }),
        });
    }
}

async function handleLogout() {
    try {
        await apiRequest('/auth/logout', { method: 'POST', skipAuthHandler: true });
    } catch {
        // Ignore network error during logout cleanup
    } finally {
        clearAuthToken();
        currentUser = null;
        closeModal();
        showToast('Anda telah keluar dari akun.', 'info');
        showAuthScreen();
    }
}

function showAuthScreen() {
    currentUser = null;
    closeModal();
    renderAuthView(appRoot, async (user) => {
        currentUser = user;
        currentPage = 'dashboard';
        renderLayoutShell();
        await navigateTo('dashboard');
    });
}

async function bootstrap() {
    setUnauthorizedHandler(() => {
        showToast('Sesi login berakhir. Silakan masuk kembali.', 'info');
        showAuthScreen();
    });

    const token = getAuthToken();
    if (!token) {
        showAuthScreen();
        return;
    }

    try {
        const res = await apiRequest('/auth/me', { skipAuthHandler: true });
        currentUser = res.data;
        renderLayoutShell();
        await navigateTo('dashboard');
    } catch {
        clearAuthToken();
        showAuthScreen();
    }
}

bootstrap();
