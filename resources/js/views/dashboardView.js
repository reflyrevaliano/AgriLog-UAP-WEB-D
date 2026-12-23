import { apiRequest } from '../api/client.js';
import {
    escapeHtml,
    formatCurrencyIdr,
    formatDateId,
    formatNumber,
    getActivityTypeBadgeClass,
} from '../utils/formatters.js';
import { renderEmptyState, renderErrorState, showToast } from '../utils/ui.js';

function renderDashboardSkeleton() {
    return `
        <div class="space-y-6">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                ${Array.from({ length: 4 }).map(() => `
                    <div class="ag-card p-5 space-y-2.5">
                        <div class="ag-skeleton h-4 w-28 rounded-md"></div>
                        <div class="ag-skeleton h-8 w-24 rounded-md"></div>
                        <div class="ag-skeleton h-3 w-36 rounded-md"></div>
                    </div>
                `).join('')}
            </div>
            <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div class="ag-card p-6 lg:col-span-2 space-y-3">
                    <div class="ag-skeleton h-5 w-48 rounded-md"></div>
                    <div class="ag-skeleton h-16 w-full rounded-xl"></div>
                    <div class="ag-skeleton h-16 w-full rounded-xl"></div>
                </div>
                <div class="ag-card p-6 space-y-3">
                    <div class="ag-skeleton h-5 w-40 rounded-md"></div>
                    <div class="ag-skeleton h-10 w-full rounded-xl"></div>
                    <div class="ag-skeleton h-10 w-full rounded-xl"></div>
                </div>
            </div>
        </div>
    `;
}

export async function renderDashboardView(container, { onNavigate }) {
    container.innerHTML = renderDashboardSkeleton();

    const loadSummary = async () => {
        container.innerHTML = renderDashboardSkeleton();
        try {
            const response = await apiRequest('/dashboard/summary');
            const summary = response.data;
            renderContent(summary);
        } catch (error) {
            container.innerHTML = renderErrorState(error.message);
            container.querySelector('[data-retry-load]')?.addEventListener('click', loadSummary);
        }
    };

    const renderContent = (summary) => {
        const totalPlots = Number(summary.total_plots || 0);
        const upcoming = Array.isArray(summary.upcoming_activities) ? summary.upcoming_activities : [];
        const breakdown = Array.isArray(summary.plot_status_breakdown) ? summary.plot_status_breakdown : [];

        container.innerHTML = `
            <div class="space-y-6">
                <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 class="text-xl font-bold text-slate-900 sm:text-2xl">Ringkasan Operasional Kebun</h2>
                        <p class="mt-0.5 text-sm text-slate-500">Pantau kondisi lahan, jadwal kerja lapangan, estimasi biaya, dan hasil panen secara real-time.</p>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <button type="button" data-nav-target="plots" class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                            Kelola Lahan
                        </button>
                        <button type="button" data-nav-target="activities" class="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800">
                            Buka Jurnal Aktivitas
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div class="ag-card p-5">
                        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Lahan &amp; Luas</p>
                        <p class="mt-2 text-2xl font-bold text-slate-900">${totalPlots} <span class="text-sm font-medium text-slate-500">Blok</span></p>
                        <p class="mt-1 text-xs text-emerald-700 font-medium">${formatNumber(summary.total_area_m2)} m² total area kelola</p>
                    </div>

                    <div class="ag-card p-5">
                        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Status Tanam</p>
                        <p class="mt-2 text-2xl font-bold text-emerald-700">${summary.active_plots} <span class="text-sm font-medium text-slate-500">Aktif</span></p>
                        <p class="mt-1 text-xs font-medium text-amber-700">${summary.ready_to_harvest_plots} blok dalam status siap panen</p>
                    </div>

                    <div class="ag-card p-5">
                        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Panen Tercatat</p>
                        <p class="mt-2 text-2xl font-bold text-slate-900">${formatNumber(summary.total_harvest_kg)} <span class="text-sm font-medium text-slate-500">kg</span></p>
                        <p class="mt-1 text-xs text-slate-500">${summary.completed_activities} aktivitas selesai dari ${summary.total_activities} catatan</p>
                    </div>

                    <div class="ag-card p-5">
                        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Akumulasi Biaya</p>
                        <p class="mt-2 text-2xl font-bold text-slate-900">${escapeHtml(formatCurrencyIdr(summary.total_cost_idr))}</p>
                        <p class="mt-1 text-xs text-amber-700 font-medium">${summary.scheduled_activities} agenda masih terjadwal</p>
                    </div>
                </div>

                <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div class="ag-card p-5 sm:p-6 lg:col-span-2">
                        <div class="flex items-center justify-between gap-3">
                            <div>
                                <h3 class="text-base font-bold text-slate-900">Agenda Aktivitas Terjadwal</h3>
                                <p class="text-xs text-slate-500">Klik "Tandai Selesai" untuk memperbarui status langsung tanpa reload.</p>
                            </div>
                            <button type="button" data-nav-target="activities" class="text-xs font-semibold text-emerald-700 hover:underline">Lihat semua →</button>
                        </div>

                        <div class="mt-4 space-y-3">
                            ${upcoming.length === 0 ? renderEmptyState({
                                title: 'Tidak ada jadwal tertunda',
                                description: 'Semua aktivitas budidaya Anda sudah selesai atau Anda belum mencatat jadwal baru.',
                            }) : upcoming.map((item) => `
                                <div class="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
                                    <div class="min-w-0 space-y-1">
                                        <div class="flex flex-wrap items-center gap-2">
                                            <span class="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getActivityTypeBadgeClass(item.activity_type)}">
                                                ${escapeHtml(item.activity_type_label)}
                                            </span>
                                            <span class="text-xs font-medium text-slate-500">${escapeHtml(formatDateId(item.activity_date))}</span>
                                        </div>
                                        <p class="truncate text-sm font-semibold text-slate-900">${escapeHtml(item.title)}</p>
                                        <p class="text-xs text-slate-500">Lahan: <span class="font-medium text-slate-700">${escapeHtml(item.plot?.name || '-')}</span>${item.plot?.commodity_name ? ` • ${escapeHtml(item.plot.commodity_name)}` : ''}</p>
                                    </div>
                                    <button type="button" data-complete-activity="${item.id}" class="shrink-0 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800">
                                        Tandai Selesai
                                    </button>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="ag-card p-5 sm:p-6">
                        <h3 class="text-base font-bold text-slate-900">Distribusi Status Lahan</h3>
                        <p class="mt-0.5 text-xs text-slate-500">Proporsi seluruh blok lahan milik Anda.</p>
                        <div class="mt-5 space-y-4">
                            ${breakdown.map((row) => {
                                const pct = totalPlots > 0 ? Math.round((row.count / totalPlots) * 100) : 0;
                                const barColor = {
                                    aktif: 'bg-emerald-600',
                                    siap_panen: 'bg-amber-500',
                                    persiapan: 'bg-sky-500',
                                    istirahat: 'bg-slate-400',
                                }[row.status] || 'bg-emerald-600';

                                return `
                                    <div>
                                        <div class="mb-1.5 flex items-center justify-between text-xs">
                                            <span class="font-semibold text-slate-700">${escapeHtml(row.label)}</span>
                                            <span class="text-slate-500">${row.count} lahan (${pct}%)</span>
                                        </div>
                                        <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                            <div class="h-full rounded-full ${barColor}" style="width: ${pct}%"></div>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;

        container.querySelectorAll('[data-nav-target]').forEach((btn) => {
            btn.addEventListener('click', () => onNavigate(btn.dataset.navTarget));
        });

        container.querySelectorAll('[data-complete-activity]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const activityId = btn.dataset.completeActivity;
                btn.disabled = true;
                btn.textContent = 'Memproses...';

                try {
                    await apiRequest(`/activities/${activityId}`, {
                        method: 'PATCH',
                        body: { status: 'selesai' },
                    });
                    showToast('Aktivitas ditandai selesai.', 'success');
                    await loadSummary();
                } catch (error) {
                    showToast(error.message || 'Gagal memperbarui status.', 'error');
                    btn.disabled = false;
                    btn.textContent = 'Tandai Selesai';
                }
            });
        });
    };

    await loadSummary();
}
