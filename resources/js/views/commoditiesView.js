import { apiRequest } from '../api/client.js';
import { escapeHtml, getWaterNeedBadgeClass } from '../utils/formatters.js';
import { renderCardsSkeleton, renderEmptyState, renderErrorState } from '../utils/ui.js';

const CATEGORY_TABS = [
    { value: '', label: 'Semua' },
    { value: 'sayuran', label: 'Sayuran' },
    { value: 'pangan', label: 'Tanaman Pangan' },
    { value: 'hortikultura', label: 'Hortikultura' },
    { value: 'buah', label: 'Buah-buahan' },
    { value: 'perkebunan', label: 'Perkebunan' },
];

export async function renderCommoditiesView(container, { onUseCommodity }) {
    const state = {
        search: '',
        category: '',
    };

    let debounceTimer = null;

    const renderShell = () => {
        container.innerHTML = `
            <div class="space-y-5">
                <div>
                    <h2 class="text-xl font-bold text-slate-900 sm:text-2xl">Katalog Referensi Komoditas</h2>
                    <p class="mt-0.5 text-sm text-slate-500">Acuan masa panen dan kebutuhan irigasi untuk setiap tanaman yang dikelola.</p>
                </div>

                <div class="ag-card p-4 space-y-3">
                    <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <input id="comm-search" type="search" class="ag-input md:max-w-sm" placeholder="Cari nama komoditas atau nama ilmiah..." value="${escapeHtml(state.search)}">
                        <div class="flex flex-wrap gap-1.5">
                            ${CATEGORY_TABS.map((tab) => {
                                const active = state.category === tab.value
                                    ? 'bg-emerald-700 text-white border-emerald-700'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50';
                                return `<button type="button" data-comm-cat="${tab.value}" class="rounded-full border px-3 py-1 text-xs font-semibold transition ${active}">${tab.label}</button>`;
                            }).join('')}
                        </div>
                    </div>
                </div>

                <div id="commodities-list-region">${renderCardsSkeleton(6)}</div>
            </div>
        `;

        container.querySelector('#comm-search')?.addEventListener('input', (e) => {
            window.clearTimeout(debounceTimer);
            debounceTimer = window.setTimeout(() => {
                state.search = e.target.value.trim();
                loadCommodities();
            }, 300);
        });

        container.querySelectorAll('[data-comm-cat]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.category = btn.dataset.commCat;
                renderShell();
                loadCommodities();
            });
        });
    };

    const loadCommodities = async () => {
        const listRegion = container.querySelector('#commodities-list-region');
        if (!listRegion) {
            return;
        }
        listRegion.innerHTML = renderCardsSkeleton(6);

        try {
            const response = await apiRequest('/commodities', { params: state });
            const items = Array.isArray(response.data) ? response.data : [];

            if (items.length === 0) {
                listRegion.innerHTML = renderEmptyState({
                    title: 'Komoditas tidak ditemukan',
                    description: 'Coba cari dengan kata kunci lain atau pilih kategori Semua.',
                });
                return;
            }

            listRegion.innerHTML = `
                <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    ${items.map((item) => `
                        <article class="ag-card flex flex-col justify-between p-5">
                            <div>
                                <div class="flex items-start justify-between gap-2">
                                    <span class="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">${escapeHtml(item.category_label)}</span>
                                    <span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getWaterNeedBadgeClass(item.water_need)}">Air: ${escapeHtml(item.water_need_label)}</span>
                                </div>
                                <h3 class="mt-3 text-base font-bold text-slate-900">${escapeHtml(item.name)}</h3>
                                <p class="text-xs italic text-slate-400">${escapeHtml(item.scientific_name || '-')}</p>
                                <p class="mt-2.5 text-xs leading-relaxed text-slate-600">${escapeHtml(item.description || '')}</p>
                            </div>

                            <div class="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                                <span class="font-semibold text-slate-700">Estimasi panen: ${item.harvest_days_estimate} hari</span>
                                <button type="button" data-use-commodity="${item.id}" class="font-semibold text-emerald-700 hover:underline">
                                    + Buka Lahan
                                </button>
                            </div>
                        </article>
                    `).join('')}
                </div>
            `;

            listRegion.querySelectorAll('[data-use-commodity]').forEach((btn) => {
                btn.addEventListener('click', () => onUseCommodity(Number(btn.dataset.useCommodity)));
            });
        } catch (error) {
            listRegion.innerHTML = renderErrorState(error.message);
            listRegion.querySelector('[data-retry-load]')?.addEventListener('click', loadCommodities);
        }
    };

    renderShell();
    await loadCommodities();
}
