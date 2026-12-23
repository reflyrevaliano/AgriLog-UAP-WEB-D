import { escapeHtml } from './formatters.js';

export function showToast(message, type = 'success') {
    const root = document.getElementById('toast-root');
    if (!root) {
        return;
    }

    const styles = {
        success: 'border-emerald-200 bg-emerald-900 text-white',
        error: 'border-rose-300 bg-rose-700 text-white',
        info: 'border-slate-200 bg-slate-900 text-white',
    }[type] || 'border-slate-200 bg-slate-900 text-white';

    const toast = document.createElement('div');
    toast.className = `pointer-events-auto flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg transition-all duration-200 ${styles}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
        <span class="leading-snug">${escapeHtml(message)}</span>
        <button type="button" class="shrink-0 rounded-md px-1.5 py-0.5 text-xs opacity-80 hover:opacity-100" aria-label="Tutup notifikasi">✕</button>
    `;

    const dismiss = () => {
        toast.classList.add('opacity-0', 'translate-y-2');
        window.setTimeout(() => toast.remove(), 180);
    };

    toast.querySelector('button')?.addEventListener('click', dismiss);
    root.appendChild(toast);
    window.setTimeout(dismiss, 4200);
}

export function closeModal() {
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot) {
        modalRoot.innerHTML = '';
    }
    document.body.classList.remove('overflow-hidden');
}

export function openModal({ title, subtitle = '', bodyHtml, maxWidthClass = 'max-w-2xl', onMount = null }) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) {
        return;
    }

    document.body.classList.add('overflow-hidden');
    modalRoot.innerHTML = `
        <div class="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]" data-modal-backdrop>
            <div class="relative flex max-h-[92vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200" role="dialog" aria-modal="true">
                <div class="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div>
                        <h3 class="text-lg font-semibold text-slate-900">${escapeHtml(title)}</h3>
                        ${subtitle ? `<p class="mt-0.5 text-xs text-slate-500">${escapeHtml(subtitle)}</p>` : ''}
                    </div>
                    <button type="button" data-modal-close class="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Tutup">
                        <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
                    </button>
                </div>
                <div class="overflow-y-auto px-5 py-5 sm:px-6" data-modal-body>
                    ${bodyHtml}
                </div>
            </div>
        </div>
    `;

    const backdrop = modalRoot.querySelector('[data-modal-backdrop]');
    modalRoot.querySelectorAll('[data-modal-close]').forEach((btn) => {
        btn.addEventListener('click', closeModal);
    });
    backdrop?.addEventListener('click', (event) => {
        if (event.target === backdrop) {
            closeModal();
        }
    });

    if (typeof onMount === 'function') {
        onMount(modalRoot.querySelector('[data-modal-body]'));
    }
}

export function confirmAction({ title, message, confirmLabel = 'Ya, Hapus', danger = true }) {
    return new Promise((resolve) => {
        let settled = false;
        const finish = (value) => {
            if (!settled) {
                settled = true;
                closeModal();
                resolve(value);
            }
        };

        const btnClass = danger
            ? 'bg-rose-600 text-white hover:bg-rose-700'
            : 'bg-emerald-700 text-white hover:bg-emerald-800';

        openModal({
            title,
            maxWidthClass: 'max-w-md',
            bodyHtml: `
                <p class="text-sm leading-relaxed text-slate-600">${escapeHtml(message)}</p>
                <div class="mt-6 flex items-center justify-end gap-2.5">
                    <button type="button" data-confirm-cancel class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Batal</button>
                    <button type="button" data-confirm-ok class="rounded-xl px-4 py-2 text-sm font-semibold transition ${btnClass}">${escapeHtml(confirmLabel)}</button>
                </div>
            `,
            onMount: (bodyEl) => {
                bodyEl.querySelector('[data-confirm-cancel]')?.addEventListener('click', () => finish(false));
                bodyEl.querySelector('[data-confirm-ok]')?.addEventListener('click', () => finish(true));
                document.querySelector('[data-modal-close]')?.addEventListener('click', () => finish(false));
            },
        });
    });
}

export function clearFormErrors(form) {
    if (!form) {
        return;
    }

    form.querySelectorAll('[data-field-error]').forEach((el) => {
        el.textContent = '';
        el.classList.add('hidden');
    });

    form.querySelectorAll('.ag-input-error').forEach((input) => {
        input.classList.remove('ag-input-error');
    });

    const summary = form.querySelector('[data-form-error-summary]');
    if (summary) {
        summary.textContent = '';
        summary.classList.add('hidden');
    }
}

export function applyFormErrors(form, error) {
    if (!form) {
        return;
    }

    clearFormErrors(form);

    const summary = form.querySelector('[data-form-error-summary]');
    if (summary && error?.message) {
        summary.textContent = error.message;
        summary.classList.remove('hidden');
    }

    const fieldErrors = error?.errors;
    if (fieldErrors && typeof fieldErrors === 'object') {
        Object.entries(fieldErrors).forEach(([field, messages]) => {
            const firstMessage = Array.isArray(messages) ? messages[0] : String(messages);
            const errorEl = form.querySelector(`[data-field-error="${field}"]`);
            const inputEl = form.querySelector(`[name="${field}"]`);

            if (errorEl) {
                errorEl.textContent = firstMessage;
                errorEl.classList.remove('hidden');
            }
            if (inputEl) {
                inputEl.classList.add('ag-input-error');
            }
        });
    }
}

export function setButtonLoading(button, isLoading, loadingText = 'Menyimpan...') {
    if (!button) {
        return;
    }

    if (isLoading) {
        button.dataset.originalHtml = button.innerHTML;
        button.disabled = true;
        button.classList.add('opacity-75', 'cursor-not-allowed');
        button.innerHTML = `<span class="inline-flex items-center gap-2"><span class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span><span>${escapeHtml(loadingText)}</span></span>`;
    } else {
        button.disabled = false;
        button.classList.remove('opacity-75', 'cursor-not-allowed');
        if (button.dataset.originalHtml) {
            button.innerHTML = button.dataset.originalHtml;
        }
    }
}

export function renderCardsSkeleton(count = 6) {
    return `
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            ${Array.from({ length: count }).map(() => `
                <div class="ag-card p-5 space-y-3">
                    <div class="flex items-center justify-between">
                        <div class="ag-skeleton h-5 w-28 rounded-md"></div>
                        <div class="ag-skeleton h-6 w-20 rounded-full"></div>
                    </div>
                    <div class="ag-skeleton h-6 w-3/4 rounded-md"></div>
                    <div class="ag-skeleton h-4 w-1/2 rounded-md"></div>
                    <div class="grid grid-cols-2 gap-2 pt-2">
                        <div class="ag-skeleton h-12 rounded-lg"></div>
                        <div class="ag-skeleton h-12 rounded-lg"></div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

export function renderErrorState(message, retryAttr = 'data-retry-load') {
    return `
        <div class="ag-card border-rose-200 bg-rose-50/70 p-8 text-center">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z"/></svg>
            </div>
            <h3 class="mt-3 text-base font-semibold text-rose-900">Gagal Memuat Data</h3>
            <p class="mt-1 text-sm text-rose-700">${escapeHtml(message)}</p>
            <button type="button" ${retryAttr} class="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700">
                Coba Lagi
            </button>
        </div>
    `;
}

export function renderEmptyState({ title, description, actionHtml = '' }) {
    return `
        <div class="ag-card border-dashed border-slate-300 bg-white/80 p-10 text-center">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            </div>
            <h3 class="mt-3 text-base font-semibold text-slate-900">${escapeHtml(title)}</h3>
            <p class="mx-auto mt-1 max-w-md text-sm text-slate-500">${escapeHtml(description)}</p>
            ${actionHtml ? `<div class="mt-5 flex flex-wrap justify-center gap-2">${actionHtml}</div>` : ''}
        </div>
    `;
}

export function renderPagination(meta, onPageAttribute = 'data-page') {
    if (!meta || meta.last_page <= 1) {
        return '';
    }

    const current = meta.current_page;
    const last = meta.last_page;
    const pages = [];
    for (let i = 1; i <= last; i += 1) {
        if (i === 1 || i === last || Math.abs(i - current) <= 1) {
            pages.push(i);
        } else if (pages[pages.length - 1] !== '...') {
            pages.push('...');
        }
    }

    return `
        <div class="mt-5 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-4 sm:flex-row">
            <p class="text-xs text-slate-500">
                Halaman <span class="font-semibold text-slate-700">${current}</span> dari <span class="font-semibold text-slate-700">${last}</span> • Total <span class="font-semibold text-slate-700">${meta.total}</span> data
            </p>
            <div class="flex flex-wrap items-center gap-1.5">
                <button type="button" ${onPageAttribute}="${current - 1}" ${current <= 1 ? 'disabled' : ''} class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45">
                    Sebelumnya
                </button>
                ${pages.map((p) => {
                    if (p === '...') {
                        return '<span class="px-1.5 text-xs text-slate-400">...</span>';
                    }
                    const active = p === current
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                    return `<button type="button" ${onPageAttribute}="${p}" class="rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${active}">${p}</button>`;
                }).join('')}
                <button type="button" ${onPageAttribute}="${current + 1}" ${current >= last ? 'disabled' : ''} class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45">
                    Berikutnya
                </button>
            </div>
        </div>
    `;
}
