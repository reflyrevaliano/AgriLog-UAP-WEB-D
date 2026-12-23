import { apiRequest } from '../api/client.js';
import {
    escapeHtml,
    formatCurrencyIdr,
    formatDateId,
    formatNumber,
    getActivityStatusBadgeClass,
    getActivityTypeBadgeClass,
} from '../utils/formatters.js';
import {
    applyFormErrors,
    clearFormErrors,
    closeModal,
    confirmAction,
    openModal,
    renderEmptyState,
    renderErrorState,
    renderPagination,
    setButtonLoading,
    showToast,
} from '../utils/ui.js';

const ACTIVITY_TYPE_OPTIONS = [
    { value: 'tanam', label: 'Penanaman' },
    { value: 'siram', label: 'Penyiraman' },
    { value: 'pupuk', label: 'Pemupukan' },
    { value: 'pengendalian_hama', label: 'Pengendalian Hama' },
    { value: 'panen', label: 'Panen' },
    { value: 'pengamatan', label: 'Pengamatan' },
];

const ACTIVITY_STATUS_OPTIONS = [
    { value: 'terjadwal', label: 'Terjadwal' },
    { value: 'selesai', label: 'Selesai' },
];

function renderActivitiesSkeleton() {
    return `
        <div class="ag-card p-5 space-y-3">
            ${Array.from({ length: 5 }).map(() => `
                <div class="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
                    <div class="space-y-2 flex-1">
                        <div class="ag-skeleton h-4 w-32 rounded-md"></div>
                        <div class="ag-skeleton h-5 w-2/3 rounded-md"></div>
                    </div>
                    <div class="ag-skeleton h-8 w-24 rounded-lg"></div>
                </div>
            `).join('')}
        </div>
    `;
}

export async function renderActivitiesView(container, options = {}) {
    const { initialAction = null } = options;

    const state = {
        search: '',
        plot_id: initialAction?.filterPlotId || '',
        activity_type: '',
        status: '',
        date_from: '',
        date_to: '',
        sort: 'date_desc',
        page: 1,
        per_page: 8,
    };

    let plotsList = [];
    let debounceTimer = null;

    const ensurePlots = async () => {
        const res = await apiRequest('/plots', { params: { per_page: 50, sort: 'name_asc' } });
        plotsList = Array.isArray(res.data) ? res.data : [];
    };

    const renderShell = () => {
        container.innerHTML = `
            <div class="space-y-5">
                <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 class="text-xl font-bold text-slate-900 sm:text-2xl">Jurnal Aktivitas Budidaya</h2>
                        <p class="mt-0.5 text-sm text-slate-500">Catat jadwal perawatan, biaya operasional, dan hasil panen seluruh blok lahan.</p>
                    </div>
                    <button type="button" id="btn-add-activity" class="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800">
                        + Catat Aktivitas
                    </button>
                </div>

                <div class="ag-card p-4">
                    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                        <div class="sm:col-span-2">
                            <input id="act-search" type="search" class="ag-input" placeholder="Cari judul aktivitas, catatan, atau nama lahan..." value="${escapeHtml(state.search)}">
                        </div>
                        <select id="act-filter-plot" class="ag-input">
                            <option value="">Semua Lahan</option>
                            ${plotsList.map((p) => `<option value="${p.id}" ${String(state.plot_id) === String(p.id) ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
                        </select>
                        <select id="act-filter-type" class="ag-input">
                            <option value="">Semua Jenis</option>
                            ${ACTIVITY_TYPE_OPTIONS.map((t) => `<option value="${t.value}" ${state.activity_type === t.value ? 'selected' : ''}>${t.label}</option>`).join('')}
                        </select>
                        <select id="act-filter-status" class="ag-input">
                            <option value="">Semua Status</option>
                            ${ACTIVITY_STATUS_OPTIONS.map((s) => `<option value="${s.value}" ${state.status === s.value ? 'selected' : ''}>${s.label}</option>`).join('')}
                        </select>
                        <div class="flex gap-2">
                            <select id="act-sort" class="ag-input">
                                <option value="date_desc" ${state.sort === 'date_desc' ? 'selected' : ''}>Tanggal Terbaru</option>
                                <option value="date_asc" ${state.sort === 'date_asc' ? 'selected' : ''}>Tanggal Terlama</option>
                                <option value="cost_desc" ${state.sort === 'cost_desc' ? 'selected' : ''}>Biaya Tertinggi</option>
                            </select>
                            <button type="button" id="act-reset-filter" class="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

                <div id="activities-list-region">${renderActivitiesSkeleton()}</div>
            </div>
        `;

        container.querySelector('#btn-add-activity')?.addEventListener('click', () => openActivityFormModal(null));

        container.querySelector('#act-search')?.addEventListener('input', (e) => {
            window.clearTimeout(debounceTimer);
            debounceTimer = window.setTimeout(() => {
                state.search = e.target.value.trim();
                state.page = 1;
                loadActivities();
            }, 300);
        });

        container.querySelector('#act-filter-plot')?.addEventListener('change', (e) => {
            state.plot_id = e.target.value;
            state.page = 1;
            loadActivities();
        });

        container.querySelector('#act-filter-type')?.addEventListener('change', (e) => {
            state.activity_type = e.target.value;
            state.page = 1;
            loadActivities();
        });

        container.querySelector('#act-filter-status')?.addEventListener('change', (e) => {
            state.status = e.target.value;
            state.page = 1;
            loadActivities();
        });

        container.querySelector('#act-sort')?.addEventListener('change', (e) => {
            state.sort = e.target.value;
            state.page = 1;
            loadActivities();
        });

        container.querySelector('#act-reset-filter')?.addEventListener('click', () => {
            state.search = '';
            state.plot_id = '';
            state.activity_type = '';
            state.status = '';
            state.date_from = '';
            state.date_to = '';
            state.sort = 'date_desc';
            state.page = 1;
            renderShell();
            loadActivities();
        });
    };

    const loadActivities = async () => {
        const listRegion = container.querySelector('#activities-list-region');
        if (!listRegion) {
            return;
        }
        listRegion.innerHTML = renderActivitiesSkeleton();

        try {
            const response = await apiRequest('/activities', { params: state });
            const items = Array.isArray(response.data) ? response.data : [];
            const meta = response.meta;

            if (items.length === 0) {
                const hasFilters = Boolean(state.search || state.plot_id || state.activity_type || state.status);
                listRegion.innerHTML = renderEmptyState({
                    title: hasFilters ? 'Aktivitas tidak ditemukan' : 'Jurnal aktivitas masih kosong',
                    description: hasFilters
                        ? 'Tidak ada catatan aktivitas yang sesuai dengan filter Anda saat ini.'
                        : 'Mulai catat penyiraman, pemupukan, atau panen pertama pada lahan Anda.',
                    actionHtml: hasFilters
                        ? '<button type="button" data-empty-reset class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Reset Filter</button>'
                        : '<button type="button" data-empty-create class="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">+ Catat Aktivitas</button>',
                });

                listRegion.querySelector('[data-empty-reset]')?.addEventListener('click', () => {
                    container.querySelector('#act-reset-filter')?.click();
                });
                listRegion.querySelector('[data-empty-create]')?.addEventListener('click', () => openActivityFormModal(null));
                return;
            }

            listRegion.innerHTML = `
                <div class="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:block">
                    <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                                <th class="px-5 py-3.5">Tanggal &amp; Jenis</th>
                                <th class="px-5 py-3.5">Aktivitas &amp; Lahan</th>
                                <th class="px-5 py-3.5">Volume / Biaya</th>
                                <th class="px-5 py-3.5">Status</th>
                                <th class="px-5 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${items.map((act) => `
                                <tr class="hover:bg-slate-50/70">
                                    <td class="px-5 py-3.5 align-top">
                                        <p class="text-xs font-semibold text-slate-800">${escapeHtml(formatDateId(act.activity_date))}</p>
                                        <span class="mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getActivityTypeBadgeClass(act.activity_type)}">
                                            ${escapeHtml(act.activity_type_label)}
                                        </span>
                                    </td>
                                    <td class="px-5 py-3.5 align-top">
                                        <button type="button" data-act-detail="${act.id}" class="text-left font-semibold text-slate-900 hover:text-emerald-700 hover:underline">
                                            ${escapeHtml(act.title)}
                                        </button>
                                        <p class="mt-0.5 text-xs text-slate-500">${escapeHtml(act.plot?.name || '-')}${act.plot?.commodity_name ? ` • ${escapeHtml(act.plot.commodity_name)}` : ''}</p>
                                    </td>
                                    <td class="px-5 py-3.5 align-top text-xs">
                                        <p class="font-medium text-slate-800">${act.quantity !== null ? `${formatNumber(act.quantity)} ${escapeHtml(act.unit || '')}` : '-'}</p>
                                        <p class="mt-0.5 text-slate-500">${escapeHtml(formatCurrencyIdr(act.cost_idr))}</p>
                                    </td>
                                    <td class="px-5 py-3.5 align-top">
                                        <button type="button" data-act-toggle="${act.id}" data-current-status="${act.status}" class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition hover:opacity-80 ${getActivityStatusBadgeClass(act.status)}" title="Klik untuk ubah status">
                                            ${escapeHtml(act.status_label)}
                                        </button>
                                    </td>
                                    <td class="px-5 py-3.5 text-right align-top">
                                        <div class="inline-flex items-center gap-1.5">
                                            <button type="button" data-act-edit="${act.id}" class="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">Edit</button>
                                            <button type="button" data-act-delete="${act.id}" data-act-title="${escapeHtml(act.title)}" class="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50">Hapus</button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>

                <div class="space-y-3 lg:hidden">
                    ${items.map((act) => `
                        <article class="ag-card p-4 space-y-3">
                            <div class="flex items-start justify-between gap-2">
                                <span class="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getActivityTypeBadgeClass(act.activity_type)}">${escapeHtml(act.activity_type_label)}</span>
                                <button type="button" data-act-toggle="${act.id}" data-current-status="${act.status}" class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getActivityStatusBadgeClass(act.status)}">${escapeHtml(act.status_label)}</button>
                            </div>
                            <div>
                                <button type="button" data-act-detail="${act.id}" class="text-left text-sm font-bold text-slate-900 hover:text-emerald-700">${escapeHtml(act.title)}</button>
                                <p class="mt-0.5 text-xs text-slate-500">${escapeHtml(act.plot?.name || '-')} • ${escapeHtml(formatDateId(act.activity_date))}</p>
                            </div>
                            <div class="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                                <span class="font-medium text-slate-700">${act.quantity !== null ? `${formatNumber(act.quantity)} ${escapeHtml(act.unit || '')} • ` : ''}${escapeHtml(formatCurrencyIdr(act.cost_idr))}</span>
                                <div class="flex gap-1.5">
                                    <button type="button" data-act-edit="${act.id}" class="rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700">Edit</button>
                                    <button type="button" data-act-delete="${act.id}" data-act-title="${escapeHtml(act.title)}" class="rounded-lg border border-rose-200 px-2.5 py-1 font-medium text-rose-700">Hapus</button>
                                </div>
                            </div>
                        </article>
                    `).join('')}
                </div>

                ${renderPagination(meta, 'data-act-page')}
            `;

            listRegion.querySelectorAll('[data-act-detail]').forEach((btn) => {
                btn.addEventListener('click', () => openActivityDetailModal(btn.dataset.actDetail));
            });

            listRegion.querySelectorAll('[data-act-toggle]').forEach((btn) => {
                btn.addEventListener('click', () => handleToggleStatus(btn.dataset.actToggle, btn.dataset.currentStatus));
            });

            listRegion.querySelectorAll('[data-act-edit]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const found = items.find((item) => String(item.id) === String(btn.dataset.actEdit));
                    if (found) {
                        openActivityFormModal(found);
                    }
                });
            });

            listRegion.querySelectorAll('[data-act-delete]').forEach((btn) => {
                btn.addEventListener('click', () => handleDeleteActivity(btn.dataset.actDelete, btn.dataset.actTitle, items.length));
            });

            listRegion.querySelectorAll('[data-act-page]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const nextPage = Number(btn.dataset.actPage);
                    if (Number.isFinite(nextPage) && nextPage >= 1 && nextPage <= meta.last_page) {
                        state.page = nextPage;
                        loadActivities();
                    }
                });
            });
        } catch (error) {
            listRegion.innerHTML = renderErrorState(error.message);
            listRegion.querySelector('[data-retry-load]')?.addEventListener('click', loadActivities);
        }
    };

    const openActivityDetailModal = async (activityId) => {
        openModal({
            title: 'Detail Aktivitas Budidaya',
            maxWidthClass: 'max-w-lg',
            bodyHtml: '<div class="ag-skeleton h-32 w-full rounded-xl"></div>',
            onMount: async (bodyEl) => {
                try {
                    const res = await apiRequest(`/activities/${activityId}`);
                    const act = res.data;
                    bodyEl.innerHTML = `
                        <div class="space-y-4 text-sm">
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <span class="rounded-full px-3 py-1 text-xs font-semibold ${getActivityTypeBadgeClass(act.activity_type)}">${escapeHtml(act.activity_type_label)}</span>
                                <span class="rounded-full px-3 py-1 text-xs font-semibold ${getActivityStatusBadgeClass(act.status)}">${escapeHtml(act.status_label)}</span>
                            </div>
                            <div>
                                <h4 class="text-base font-bold text-slate-900">${escapeHtml(act.title)}</h4>
                                <p class="mt-0.5 text-xs text-slate-500">Tanggal: ${escapeHtml(formatDateId(act.activity_date))}</p>
                            </div>
                            <div class="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
                                <div>
                                    <span class="text-slate-400">Lahan</span>
                                    <p class="mt-0.5 font-semibold text-slate-800">${escapeHtml(act.plot?.name || '-')}</p>
                                </div>
                                <div>
                                    <span class="text-slate-400">Komoditas</span>
                                    <p class="mt-0.5 font-semibold text-slate-800">${escapeHtml(act.plot?.commodity_name || '-')}</p>
                                </div>
                                <div>
                                    <span class="text-slate-400">Volume / Jumlah</span>
                                    <p class="mt-0.5 font-semibold text-slate-800">${act.quantity !== null ? `${formatNumber(act.quantity)} ${escapeHtml(act.unit || '')}` : '-'}</p>
                                </div>
                                <div>
                                    <span class="text-slate-400">Biaya Operasional</span>
                                    <p class="mt-0.5 font-semibold text-slate-800">${escapeHtml(formatCurrencyIdr(act.cost_idr))}</p>
                                </div>
                            </div>
                            ${act.notes ? `
                                <div>
                                    <span class="text-xs font-semibold uppercase tracking-wide text-slate-500">Catatan</span>
                                    <p class="mt-1 text-sm text-slate-700">${escapeHtml(act.notes)}</p>
                                </div>
                            ` : ''}
                        </div>
                    `;
                } catch (error) {
                    bodyEl.innerHTML = renderErrorState(error.message);
                }
            },
        });
    };

    const openActivityFormModal = (activity = null, preselectedPlotId = null) => {
        if (plotsList.length === 0) {
            showToast('Buat minimal 1 lahan tanam terlebih dahulu sebelum mencatat aktivitas.', 'info');
            return;
        }

        const isEdit = Boolean(activity);
        const defaultPlotId = activity?.plot_id ?? preselectedPlotId ?? plotsList[0]?.id ?? '';
        const todayIso = new Date().toISOString().slice(0, 10);

        openModal({
            title: isEdit ? 'Edit Aktivitas Budidaya' : 'Catat Aktivitas Baru',
            subtitle: isEdit ? activity.title : 'Catat kegiatan tanam, siram, pemupukan, atau panen.',
            bodyHtml: `
                <form id="activity-form" class="space-y-4" novalidate>
                    <div data-form-error-summary class="hidden rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"></div>

                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div class="sm:col-span-2">
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="act-title">Judul Aktivitas *</label>
                            <input id="act-title" name="title" type="text" class="ag-input" value="${escapeHtml(activity?.title || '')}" placeholder="Contoh: Pemupukan NPK Susulan I">
                            <p data-field-error="title" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="act-plot">Lahan Tanam *</label>
                            <select id="act-plot" name="plot_id" class="ag-input">
                                <option value="">Pilih Lahan</option>
                                ${plotsList.map((p) => `<option value="${p.id}" ${String(defaultPlotId) === String(p.id) ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
                            </select>
                            <p data-field-error="plot_id" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="act-type">Jenis Aktivitas *</label>
                            <select id="act-type" name="activity_type" class="ag-input">
                                ${ACTIVITY_TYPE_OPTIONS.map((t) => `<option value="${t.value}" ${(activity?.activity_type || 'siram') === t.value ? 'selected' : ''}>${t.label}</option>`).join('')}
                            </select>
                            <p data-field-error="activity_type" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="act-date">Tanggal *</label>
                            <input id="act-date" name="activity_date" type="date" class="ag-input" value="${escapeHtml(activity?.activity_date || todayIso)}">
                            <p data-field-error="activity_date" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="act-status">Status *</label>
                            <select id="act-status" name="status" class="ag-input">
                                ${ACTIVITY_STATUS_OPTIONS.map((s) => `<option value="${s.value}" ${(activity?.status || 'terjadwal') === s.value ? 'selected' : ''}>${s.label}</option>`).join('')}
                            </select>
                            <p data-field-error="status" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="act-qty">Jumlah / Volume <span class="font-normal text-slate-400">(opsional)</span></label>
                            <input id="act-qty" name="quantity" type="number" step="0.01" class="ag-input" value="${activity?.quantity ?? ''}" placeholder="Contoh: 25">
                            <p data-field-error="quantity" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="act-unit">Satuan <span class="font-normal text-slate-400">(wajib jika jumlah diisi)</span></label>
                            <input id="act-unit" name="unit" type="text" class="ag-input" value="${escapeHtml(activity?.unit || '')}" placeholder="kg / liter / bibit">
                            <p data-field-error="unit" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div class="sm:col-span-2">
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="act-cost">Biaya Operasional (Rp)</label>
                            <input id="act-cost" name="cost_idr" type="number" step="1" class="ag-input" value="${activity?.cost_idr ?? 0}">
                            <p data-field-error="cost_idr" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div class="sm:col-span-2">
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="act-notes">Catatan</label>
                            <textarea id="act-notes" name="notes" rows="2" class="ag-input" placeholder="Dosis, kondisi cuaca saat kerja, atau keterangan panen">${escapeHtml(activity?.notes || '')}</textarea>
                            <p data-field-error="notes" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>
                    </div>

                    <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                        <button type="button" data-cancel-act class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Batal</button>
                        <button type="submit" id="act-save-btn" class="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800">
                            ${isEdit ? 'Simpan Perubahan' : 'Simpan Aktivitas'}
                        </button>
                    </div>
                </form>
            `,
            onMount: (bodyEl) => {
                bodyEl.querySelector('[data-cancel-act]')?.addEventListener('click', closeModal);

                const form = bodyEl.querySelector('#activity-form');
                form?.addEventListener('submit', async (event) => {
                    event.preventDefault();
                    clearFormErrors(form);

                    const saveBtn = bodyEl.querySelector('#act-save-btn');
                    setButtonLoading(saveBtn, true, 'Menyimpan...');

                    const raw = Object.fromEntries(new FormData(form).entries());
                    const payload = {
                        plot_id: raw.plot_id ? Number(raw.plot_id) : '',
                        activity_type: raw.activity_type,
                        title: raw.title,
                        activity_date: raw.activity_date,
                        status: raw.status,
                        quantity: raw.quantity === '' ? null : Number(raw.quantity),
                        unit: raw.unit.trim() === '' ? null : raw.unit.trim(),
                        cost_idr: raw.cost_idr === '' ? 0 : Number(raw.cost_idr),
                        notes: raw.notes.trim() === '' ? null : raw.notes.trim(),
                    };

                    try {
                        if (isEdit) {
                            await apiRequest(`/activities/${activity.id}`, { method: 'PUT', body: payload });
                            showToast('Aktivitas budidaya diperbarui.', 'success');
                        } else {
                            await apiRequest('/activities', { method: 'POST', body: payload });
                            showToast('Aktivitas budidaya berhasil dicatat.', 'success');
                            state.page = 1;
                        }
                        closeModal();
                        await loadActivities();
                    } catch (error) {
                        applyFormErrors(form, error);
                        showToast(error.message || 'Gagal menyimpan aktivitas.', 'error');
                    } finally {
                        setButtonLoading(saveBtn, false);
                    }
                });
            },
        });
    };

    const handleToggleStatus = async (activityId, currentStatus) => {
        const nextStatus = currentStatus === 'selesai' ? 'terjadwal' : 'selesai';
        try {
            await apiRequest(`/activities/${activityId}`, {
                method: 'PATCH',
                body: { status: nextStatus },
            });
            showToast(`Status diubah menjadi ${nextStatus === 'selesai' ? 'Selesai' : 'Terjadwal'}.`, 'success');
            await loadActivities();
        } catch (error) {
            showToast(error.message || 'Gagal mengubah status.', 'error');
        }
    };

    const handleDeleteActivity = async (activityId, title, itemsOnPage) => {
        const confirmed = await confirmAction({
            title: 'Hapus Catatan Aktivitas?',
            message: `Catatan "${title}" akan dihapus permanen dari jurnal budidaya.`,
            confirmLabel: 'Ya, Hapus',
        });

        if (!confirmed) {
            return;
        }

        try {
            await apiRequest(`/activities/${activityId}`, { method: 'DELETE' });
            showToast('Aktivitas berhasil dihapus.', 'success');
            if (itemsOnPage <= 1 && state.page > 1) {
                state.page -= 1;
            }
            await loadActivities();
        } catch (error) {
            showToast(error.message || 'Gagal menghapus aktivitas.', 'error');
        }
    };

    try {
        await ensurePlots();
    } catch {
        // Handled cleanly in list view
    }

    renderShell();
    await loadActivities();

    if (initialAction?.type === 'create') {
        openActivityFormModal(null, initialAction.plotId || null);
    }
}
