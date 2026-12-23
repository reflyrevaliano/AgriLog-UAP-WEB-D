import { apiRequest } from '../api/client.js';
import { fetchPlotWeather } from '../api/weather.js';
import {
    escapeHtml,
    formatCurrencyIdr,
    formatDateId,
    formatNumber,
    getActivityStatusBadgeClass,
    getActivityTypeBadgeClass,
    getPlotStatusBadgeClass,
    getWaterNeedBadgeClass,
} from '../utils/formatters.js';
import {
    applyFormErrors,
    clearFormErrors,
    closeModal,
    confirmAction,
    openModal,
    renderCardsSkeleton,
    renderEmptyState,
    renderErrorState,
    renderPagination,
    setButtonLoading,
    showToast,
} from '../utils/ui.js';

const LOCATION_PRESETS = [
    { label: 'Karangploso, Malang', lat: -7.8935, lng: 112.5964 },
    { label: 'Batu, Jawa Timur', lat: -7.8712, lng: 112.5283 },
    { label: 'Pujon, Malang', lat: -7.8442, lng: 112.4667 },
    { label: 'Kepanjen, Malang', lat: -8.1304, lng: 112.5731 },
];

const SOIL_OPTIONS = [
    { value: 'alluvial', label: 'Alluvial' },
    { value: 'latosol', label: 'Latosol' },
    { value: 'andosol', label: 'Andosol' },
    { value: 'regosol', label: 'Regosol' },
    { value: 'hidroponik', label: 'Media Hidroponik' },
    { value: 'lainnya', label: 'Lainnya' },
];

const STATUS_OPTIONS = [
    { value: 'persiapan', label: 'Persiapan Lahan' },
    { value: 'aktif', label: 'Aktif Tumbuh' },
    { value: 'siap_panen', label: 'Siap Panen' },
    { value: 'istirahat', label: 'Masa Istirahat' },
];

export async function renderPlotsView(container, options = {}) {
    const { initialAction = null, onQuickCreateActivity = null } = options;

    const state = {
        search: '',
        status: '',
        commodity_id: '',
        soil_type: '',
        sort: 'latest',
        page: 1,
        per_page: 6,
    };

    let commodities = [];
    let debounceTimer = null;

    const ensureCommodities = async () => {
        if (commodities.length > 0) {
            return commodities;
        }
        const res = await apiRequest('/commodities');
        commodities = Array.isArray(res.data) ? res.data : [];
        return commodities;
    };

    const renderShell = () => {
        container.innerHTML = `
            <div class="space-y-5">
                <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 class="text-xl font-bold text-slate-900 sm:text-2xl">Manajemen Lahan Tanam</h2>
                        <p class="mt-0.5 text-sm text-slate-500">Kelola blok lahan, pantau komoditas, serta cek prakiraan cuaca Open-Meteo per lokasi.</p>
                    </div>
                    <button type="button" id="btn-add-plot" class="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800">
                        <span>+ Tambah Lahan</span>
                    </button>
                </div>

                <div class="ag-card p-4">
                    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        <div class="sm:col-span-2 lg:col-span-2">
                            <input id="plot-search" type="search" class="ag-input" placeholder="Cari nama lahan, lokasi, atau komoditas..." value="${escapeHtml(state.search)}">
                        </div>
                        <select id="plot-filter-status" class="ag-input">
                            <option value="">Semua Status</option>
                            ${STATUS_OPTIONS.map((opt) => `<option value="${opt.value}" ${state.status === opt.value ? 'selected' : ''}>${opt.label}</option>`).join('')}
                        </select>
                        <select id="plot-filter-commodity" class="ag-input">
                            <option value="">Semua Komoditas</option>
                            ${commodities.map((c) => `<option value="${c.id}" ${String(state.commodity_id) === String(c.id) ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
                        </select>
                        <div class="flex gap-2">
                            <select id="plot-sort" class="ag-input">
                                <option value="latest" ${state.sort === 'latest' ? 'selected' : ''}>Terbaru</option>
                                <option value="area_desc" ${state.sort === 'area_desc' ? 'selected' : ''}>Terluas</option>
                                <option value="name_asc" ${state.sort === 'name_asc' ? 'selected' : ''}>Nama A-Z</option>
                                <option value="planted_desc" ${state.sort === 'planted_desc' ? 'selected' : ''}>Tanam Terbaru</option>
                            </select>
                            <button type="button" id="plot-reset-filter" class="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50" title="Reset semua filter">
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

                <div id="plots-list-region">${renderCardsSkeleton(6)}</div>
            </div>
        `;

        container.querySelector('#btn-add-plot')?.addEventListener('click', () => openPlotFormModal(null));

        container.querySelector('#plot-search')?.addEventListener('input', (e) => {
            window.clearTimeout(debounceTimer);
            debounceTimer = window.setTimeout(() => {
                state.search = e.target.value.trim();
                state.page = 1;
                loadPlots();
            }, 300);
        });

        container.querySelector('#plot-filter-status')?.addEventListener('change', (e) => {
            state.status = e.target.value;
            state.page = 1;
            loadPlots();
        });

        container.querySelector('#plot-filter-commodity')?.addEventListener('change', (e) => {
            state.commodity_id = e.target.value;
            state.page = 1;
            loadPlots();
        });

        container.querySelector('#plot-sort')?.addEventListener('change', (e) => {
            state.sort = e.target.value;
            state.page = 1;
            loadPlots();
        });

        container.querySelector('#plot-reset-filter')?.addEventListener('click', () => {
            state.search = '';
            state.status = '';
            state.commodity_id = '';
            state.soil_type = '';
            state.sort = 'latest';
            state.page = 1;
            renderShell();
            loadPlots();
        });
    };

    const loadPlots = async () => {
        const listRegion = container.querySelector('#plots-list-region');
        if (!listRegion) {
            return;
        }
        listRegion.innerHTML = renderCardsSkeleton(6);

        try {
            const response = await apiRequest('/plots', { params: state });
            const items = Array.isArray(response.data) ? response.data : [];
            const meta = response.meta;

            if (items.length === 0) {
                const hasActiveFilters = Boolean(state.search || state.status || state.commodity_id || state.soil_type);
                listRegion.innerHTML = renderEmptyState({
                    title: hasActiveFilters ? 'Tidak ada lahan yang cocok' : 'Belum ada data lahan tanam',
                    description: hasActiveFilters
                        ? 'Coba ubah kata kunci pencarian atau reset filter untuk melihat seluruh lahan Anda.'
                        : 'Tambahkan blok lahan pertama Anda untuk mulai mencatat budidaya dan memantau cuaca.',
                    actionHtml: hasActiveFilters
                        ? '<button type="button" data-empty-reset class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Reset Filter</button>'
                        : '<button type="button" data-empty-create class="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">+ Tambah Lahan Pertama</button>',
                });

                listRegion.querySelector('[data-empty-reset]')?.addEventListener('click', () => {
                    container.querySelector('#plot-reset-filter')?.click();
                });
                listRegion.querySelector('[data-empty-create]')?.addEventListener('click', () => openPlotFormModal(null));
                return;
            }

            listRegion.innerHTML = `
                <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    ${items.map((plot) => `
                        <article class="ag-card flex flex-col justify-between p-5 transition hover:border-emerald-300">
                            <div>
                                <div class="flex items-start justify-between gap-2">
                                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getPlotStatusBadgeClass(plot.status)}">
                                        ${escapeHtml(plot.status_label)}
                                    </span>
                                    <span class="text-xs font-medium text-slate-400">${plot.activities_count ?? 0} aktivitas</span>
                                </div>

                                <h3 class="mt-3 text-base font-bold text-slate-900">${escapeHtml(plot.name)}</h3>
                                <p class="mt-0.5 text-xs text-slate-500">${escapeHtml(plot.location)}</p>

                                <div class="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs">
                                    <div>
                                        <span class="block text-[11px] text-slate-400">Komoditas</span>
                                        <span class="mt-0.5 block truncate font-semibold text-slate-800">${escapeHtml(plot.commodity?.name || '-')}</span>
                                    </div>
                                    <div>
                                        <span class="block text-[11px] text-slate-400">Luas &amp; Tanah</span>
                                        <span class="mt-0.5 block font-semibold text-slate-800">${formatNumber(plot.area_m2)} m² • ${escapeHtml(plot.soil_type_label)}</span>
                                    </div>
                                </div>
                            </div>

                            <div class="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                                <button type="button" data-plot-detail="${plot.id}" class="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100">
                                    Detail &amp; Cuaca
                                </button>
                                <div class="flex items-center gap-1.5">
                                    <button type="button" data-plot-edit="${plot.id}" class="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                                        Edit
                                    </button>
                                    <button type="button" data-plot-delete="${plot.id}" data-plot-name="${escapeHtml(plot.name)}" class="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50">
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        </article>
                    `).join('')}
                </div>
                ${renderPagination(meta, 'data-plot-page')}
            `;

            listRegion.querySelectorAll('[data-plot-detail]').forEach((btn) => {
                btn.addEventListener('click', () => openPlotDetailModal(btn.dataset.plotDetail));
            });

            listRegion.querySelectorAll('[data-plot-edit]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const found = items.find((p) => String(p.id) === String(btn.dataset.plotEdit));
                    if (found) {
                        openPlotFormModal(found);
                    }
                });
            });

            listRegion.querySelectorAll('[data-plot-delete]').forEach((btn) => {
                btn.addEventListener('click', () => handleDeletePlot(btn.dataset.plotDelete, btn.dataset.plotName, items.length));
            });

            listRegion.querySelectorAll('[data-plot-page]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const nextPage = Number(btn.dataset.plotPage);
                    if (Number.isFinite(nextPage) && nextPage >= 1 && nextPage <= meta.last_page) {
                        state.page = nextPage;
                        loadPlots();
                    }
                });
            });
        } catch (error) {
            listRegion.innerHTML = renderErrorState(error.message);
            listRegion.querySelector('[data-retry-load]')?.addEventListener('click', loadPlots);
        }
    };

    const openPlotDetailModal = async (plotId) => {
        openModal({
            title: 'Memuat Detail Lahan...',
            bodyHtml: `
                <div class="space-y-3 py-4">
                    <div class="ag-skeleton h-6 w-1/2 rounded-md"></div>
                    <div class="ag-skeleton h-28 w-full rounded-xl"></div>
                    <div class="ag-skeleton h-24 w-full rounded-xl"></div>
                </div>
            `,
            onMount: async (bodyEl) => {
                try {
                    const res = await apiRequest(`/plots/${plotId}`);
                    const plot = res.data;

                    const headerTitle = document.querySelector('[role="dialog"] h3');
                    if (headerTitle) {
                        headerTitle.textContent = plot.name;
                    }

                    const recent = Array.isArray(plot.recent_activities) ? plot.recent_activities : [];

                    bodyEl.innerHTML = `
                        <div class="space-y-5">
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p class="text-sm font-medium text-slate-600">${escapeHtml(plot.location)}</p>
                                    <p class="text-xs text-slate-400">Koordinat: ${plot.latitude}, ${plot.longitude}</p>
                                </div>
                                <span class="inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getPlotStatusBadgeClass(plot.status)}">
                                    ${escapeHtml(plot.status_label)}
                                </span>
                            </div>

                            <div class="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-4">
                                <div>
                                    <span class="text-slate-400">Komoditas</span>
                                    <p class="mt-0.5 font-semibold text-slate-900">${escapeHtml(plot.commodity?.name || '-')}</p>
                                </div>
                                <div>
                                    <span class="text-slate-400">Luas Lahan</span>
                                    <p class="mt-0.5 font-semibold text-slate-900">${formatNumber(plot.area_m2)} m²</p>
                                </div>
                                <div>
                                    <span class="text-slate-400">Jenis Tanah</span>
                                    <p class="mt-0.5 font-semibold text-slate-900">${escapeHtml(plot.soil_type_label)}</p>
                                </div>
                                <div>
                                    <span class="text-slate-400">Tanggal Tanam</span>
                                    <p class="mt-0.5 font-semibold text-slate-900">${escapeHtml(formatDateId(plot.planted_at))}</p>
                                </div>
                            </div>

                            ${plot.commodity ? `
                                <div class="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs text-emerald-900">
                                    <span class="font-semibold">Referensi Agronomi:</span>
                                    <span>Estimasi Panen ${plot.commodity.harvest_days_estimate} hari</span>
                                    <span>•</span>
                                    <span class="inline-flex rounded-full px-2 py-0.5 font-semibold ${getWaterNeedBadgeClass(plot.commodity.water_need)}">Kebutuhan Air: ${escapeHtml(plot.commodity.water_need_label)}</span>
                                </div>
                            ` : ''}

                            <div id="plot-weather-card" class="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
                                <div class="flex items-center gap-2 text-xs font-medium text-sky-800">
                                    <span class="h-4 w-4 animate-spin rounded-full border-2 border-sky-300 border-t-sky-700"></span>
                                    <span>Mengambil prakiraan cuaca lapangan dari Open-Meteo API...</span>
                                </div>
                            </div>

                            ${plot.notes ? `
                                <div>
                                    <h4 class="text-xs font-semibold uppercase tracking-wide text-slate-500">Catatan Lahan</h4>
                                    <p class="mt-1 text-sm text-slate-700">${escapeHtml(plot.notes)}</p>
                                </div>
                            ` : ''}

                            <div>
                                <div class="flex items-center justify-between gap-2">
                                    <h4 class="text-xs font-semibold uppercase tracking-wide text-slate-500">Aktivitas Terbaru (${plot.activities_count ?? recent.length})</h4>
                                    ${typeof onQuickCreateActivity === 'function' ? `
                                        <button type="button" id="detail-add-activity" class="text-xs font-semibold text-emerald-700 hover:underline">
                                            + Catat Aktivitas di Lahan Ini
                                        </button>
                                    ` : ''}
                                </div>
                                <div class="mt-2.5 space-y-2">
                                    ${recent.length === 0 ? `
                                        <p class="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">Belum ada aktivitas tercatat di lahan ini.</p>
                                    ` : recent.map((act) => `
                                        <div class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs">
                                            <div class="min-w-0">
                                                <div class="flex items-center gap-2">
                                                    <span class="rounded-full px-2 py-0.5 text-[10px] font-semibold ${getActivityTypeBadgeClass(act.activity_type)}">${escapeHtml(act.activity_type_label)}</span>
                                                    <span class="text-slate-400">${escapeHtml(formatDateId(act.activity_date))}</span>
                                                </div>
                                                <p class="mt-1 truncate font-semibold text-slate-800">${escapeHtml(act.title)}</p>
                                            </div>
                                            <div class="shrink-0 text-right">
                                                <span class="inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${getActivityStatusBadgeClass(act.status)}">${escapeHtml(act.status_label)}</span>
                                                <p class="mt-1 text-[11px] text-slate-500">${escapeHtml(formatCurrencyIdr(act.cost_idr))}</p>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        </div>
                    `;

                    bodyEl.querySelector('#detail-add-activity')?.addEventListener('click', () => {
                        closeModal();
                        onQuickCreateActivity(plot.id);
                    });

                    const renderWeather = async () => {
                        const weatherEl = bodyEl.querySelector('#plot-weather-card');
                        if (!weatherEl) {
                            return;
                        }
                        const weather = await fetchPlotWeather(plot);
                        if (!bodyEl.contains(weatherEl)) {
                            return;
                        }

                        const isFallback = weather.source === 'fallback';
                        weatherEl.className = isFallback
                            ? 'rounded-xl border border-amber-200 bg-amber-50/70 p-4'
                            : 'rounded-xl border border-sky-200 bg-sky-50/70 p-4';

                        weatherEl.innerHTML = `
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <div class="flex items-center gap-2">
                                    <span class="text-xs font-bold uppercase tracking-wide ${isFallback ? 'text-amber-900' : 'text-sky-900'}">
                                        ${isFallback ? 'Panduan Cuaca (Fallback Offline)' : 'Cuaca Lapangan (Open-Meteo)'}
                                    </span>
                                    <span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${weather.badgeClass}">
                                        ${escapeHtml(weather.conditionLabel)}
                                    </span>
                                </div>
                                <button type="button" id="retry-weather-btn" class="text-[11px] font-semibold text-slate-600 hover:underline">Muat Ulang</button>
                            </div>
                            ${!isFallback ? `
                                <div class="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                                    <div class="rounded-lg bg-white/80 p-2">
                                        <span class="text-slate-400">Suhu</span>
                                        <p class="font-bold text-slate-900">${weather.temperatureC} °C</p>
                                    </div>
                                    <div class="rounded-lg bg-white/80 p-2">
                                        <span class="text-slate-400">Kelembapan</span>
                                        <p class="font-bold text-slate-900">${weather.humidityPct}%</p>
                                    </div>
                                    <div class="rounded-lg bg-white/80 p-2">
                                        <span class="text-slate-400">Peluang Hujan</span>
                                        <p class="font-bold text-slate-900">${weather.rainProbabilityPct}%</p>
                                    </div>
                                    <div class="rounded-lg bg-white/80 p-2">
                                        <span class="text-slate-400">Angin</span>
                                        <p class="font-bold text-slate-900">${weather.windKmh} km/j</p>
                                    </div>
                                </div>
                            ` : `
                                <p class="mt-1.5 text-xs text-amber-800">${escapeHtml(weather.reason)}</p>
                            `}
                            <p class="mt-3 text-xs font-medium leading-relaxed text-slate-700">
                                <span class="font-semibold">Rekomendasi:</span> ${escapeHtml(weather.advice)}
                            </p>
                        `;

                        weatherEl.querySelector('#retry-weather-btn')?.addEventListener('click', () => {
                            weatherEl.innerHTML = '<p class="text-xs font-medium text-sky-800">Menghubungi ulang Open-Meteo API...</p>';
                            renderWeather();
                        });
                    };

                    renderWeather();
                } catch (error) {
                    bodyEl.innerHTML = renderErrorState(error.message);
                    bodyEl.querySelector('[data-retry-load]')?.addEventListener('click', () => {
                        closeModal();
                        openPlotDetailModal(plotId);
                    });
                }
            },
        });
    };

    const openPlotFormModal = (plot = null, preselectedCommodityId = null) => {
        const isEdit = Boolean(plot);
        const defaultCommodityId = plot?.commodity_id ?? preselectedCommodityId ?? commodities[0]?.id ?? '';

        openModal({
            title: isEdit ? 'Ubah Data Lahan' : 'Tambah Lahan Tanam Baru',
            subtitle: isEdit ? `Mengedit ${plot.name}` : 'Lengkapi detail koordinat, luas, dan komoditas lahan.',
            bodyHtml: `
                <form id="plot-form" class="space-y-4" novalidate>
                    <div data-form-error-summary class="hidden rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"></div>

                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div class="sm:col-span-2">
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="plot-name">Nama Blok / Lahan *</label>
                            <input id="plot-name" name="name" type="text" class="ag-input" value="${escapeHtml(plot?.name || '')}" placeholder="Contoh: Blok Utara A2">
                            <p data-field-error="name" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="plot-commodity">Komoditas *</label>
                            <select id="plot-commodity" name="commodity_id" class="ag-input">
                                <option value="">Pilih Komoditas</option>
                                ${commodities.map((c) => `<option value="${c.id}" ${String(defaultCommodityId) === String(c.id) ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
                            </select>
                            <p data-field-error="commodity_id" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="plot-status">Status Lahan *</label>
                            <select id="plot-status" name="status" class="ag-input">
                                ${STATUS_OPTIONS.map((opt) => `<option value="${opt.value}" ${(plot?.status || 'aktif') === opt.value ? 'selected' : ''}>${opt.label}</option>`).join('')}
                            </select>
                            <p data-field-error="status" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div class="sm:col-span-2">
                            <div class="mb-1 flex flex-wrap items-center justify-between gap-2">
                                <label class="text-xs font-semibold text-slate-700" for="plot-location">Lokasi Lahan *</label>
                                <div class="flex flex-wrap gap-1">
                                    ${LOCATION_PRESETS.map((preset, idx) => `
                                        <button type="button" data-loc-preset="${idx}" class="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700 hover:bg-emerald-100 hover:text-emerald-800">${escapeHtml(preset.label.split(',')[0])}</button>
                                    `).join('')}
                                </div>
                            </div>
                            <input id="plot-location" name="location" type="text" class="ag-input" value="${escapeHtml(plot?.location || '')}" placeholder="Contoh: Pujon, Malang">
                            <p data-field-error="location" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="plot-lat">Latitude *</label>
                            <input id="plot-lat" name="latitude" type="number" step="any" class="ag-input" value="${plot?.latitude ?? '-7.8935'}">
                            <p data-field-error="latitude" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="plot-lng">Longitude *</label>
                            <input id="plot-lng" name="longitude" type="number" step="any" class="ag-input" value="${plot?.longitude ?? '112.5964'}">
                            <p data-field-error="longitude" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="plot-area">Luas Lahan (m²) *</label>
                            <input id="plot-area" name="area_m2" type="number" step="0.01" class="ag-input" value="${plot?.area_m2 ?? ''}" placeholder="Contoh: 1200">
                            <p data-field-error="area_m2" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="plot-soil">Jenis Tanah / Media *</label>
                            <select id="plot-soil" name="soil_type" class="ag-input">
                                ${SOIL_OPTIONS.map((opt) => `<option value="${opt.value}" ${(plot?.soil_type || 'andosol') === opt.value ? 'selected' : ''}>${opt.label}</option>`).join('')}
                            </select>
                            <p data-field-error="soil_type" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div class="sm:col-span-2">
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="plot-planted">Tanggal Tanam <span class="font-normal text-slate-400">(opsional)</span></label>
                            <input id="plot-planted" name="planted_at" type="date" class="ag-input" value="${escapeHtml(plot?.planted_at || '')}">
                            <p data-field-error="planted_at" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>

                        <div class="sm:col-span-2">
                            <label class="mb-1 block text-xs font-semibold text-slate-700" for="plot-notes">Catatan Lahan</label>
                            <textarea id="plot-notes" name="notes" rows="2" class="ag-input" placeholder="Kondisi drainase, sistem irigasi, dll.">${escapeHtml(plot?.notes || '')}</textarea>
                            <p data-field-error="notes" class="mt-1 hidden text-xs text-rose-600"></p>
                        </div>
                    </div>

                    <div class="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                        <button type="button" data-cancel-plot class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Batal</button>
                        <button type="submit" id="plot-save-btn" class="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800">
                            ${isEdit ? 'Simpan Perubahan' : 'Simpan Lahan'}
                        </button>
                    </div>
                </form>
            `,
            onMount: (bodyEl) => {
                bodyEl.querySelector('[data-cancel-plot]')?.addEventListener('click', closeModal);

                bodyEl.querySelectorAll('[data-loc-preset]').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const preset = LOCATION_PRESETS[Number(btn.dataset.locPreset)];
                        if (!preset) {
                            return;
                        }
                        bodyEl.querySelector('#plot-location').value = preset.label;
                        bodyEl.querySelector('#plot-lat').value = preset.lat;
                        bodyEl.querySelector('#plot-lng').value = preset.lng;
                    });
                });

                const form = bodyEl.querySelector('#plot-form');
                form?.addEventListener('submit', async (event) => {
                    event.preventDefault();
                    clearFormErrors(form);

                    const saveBtn = bodyEl.querySelector('#plot-save-btn');
                    setButtonLoading(saveBtn, true, 'Menyimpan...');

                    const raw = Object.fromEntries(new FormData(form).entries());
                    const payload = {
                        commodity_id: raw.commodity_id ? Number(raw.commodity_id) : '',
                        name: raw.name,
                        location: raw.location,
                        latitude: raw.latitude === '' ? '' : Number(raw.latitude),
                        longitude: raw.longitude === '' ? '' : Number(raw.longitude),
                        area_m2: raw.area_m2 === '' ? '' : Number(raw.area_m2),
                        soil_type: raw.soil_type,
                        planted_at: raw.planted_at || null,
                        status: raw.status,
                        notes: raw.notes || null,
                    };

                    try {
                        if (isEdit) {
                            await apiRequest(`/plots/${plot.id}`, { method: 'PUT', body: payload });
                            showToast('Data lahan berhasil diperbarui.', 'success');
                        } else {
                            await apiRequest('/plots', { method: 'POST', body: payload });
                            showToast('Lahan baru berhasil ditambahkan.', 'success');
                            state.page = 1;
                        }
                        closeModal();
                        await loadPlots();
                    } catch (error) {
                        applyFormErrors(form, error);
                        showToast(error.message || 'Gagal menyimpan lahan.', 'error');
                    } finally {
                        setButtonLoading(saveBtn, false);
                    }
                });
            },
        });
    };

    const handleDeletePlot = async (plotId, plotName, itemsOnPage) => {
        const confirmed = await confirmAction({
            title: 'Hapus Lahan Tanam?',
            message: `Lahan "${plotName}" beserta seluruh riwayat aktivitas di dalamnya akan dihapus permanen.`,
            confirmLabel: 'Ya, Hapus Lahan',
        });

        if (!confirmed) {
            return;
        }

        try {
            await apiRequest(`/plots/${plotId}`, { method: 'DELETE' });
            showToast(`Lahan "${plotName}" berhasil dihapus.`, 'success');
            if (itemsOnPage <= 1 && state.page > 1) {
                state.page -= 1;
            }
            await loadPlots();
        } catch (error) {
            showToast(error.message || 'Gagal menghapus lahan.', 'error');
        }
    };

    try {
        await ensureCommodities();
    } catch {
        // Proceed cleanly; list request handles connectivity reporting
    }

    renderShell();
    await loadPlots();

    if (initialAction?.type === 'create') {
        openPlotFormModal(null, initialAction.commodityId || null);
    }
}
