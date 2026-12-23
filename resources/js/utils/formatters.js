export function escapeHtml(value) {
    if (value === null || value === undefined) {
        return '';
    }

    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

export function formatCurrencyIdr(amount) {
    const num = Number(amount || 0);
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(num);
}

export function formatNumber(value, maxDecimals = 2) {
    if (value === null || value === undefined || value === '') {
        return '-';
    }

    return new Intl.NumberFormat('id-ID', {
        maximumFractionDigits: maxDecimals,
    }).format(Number(value));
}

export function formatDateId(dateString) {
    if (!dateString) {
        return '-';
    }

    const parsed = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
        return escapeHtml(dateString);
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(parsed);
}

export function getPlotStatusBadgeClass(status) {
    return {
        persiapan: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
        aktif: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
        siap_panen: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
        istirahat: 'bg-stone-100 text-stone-700 ring-1 ring-stone-200',
    }[status] || 'bg-slate-100 text-slate-700';
}

export function getActivityTypeBadgeClass(type) {
    return {
        tanam: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
        siram: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
        pupuk: 'bg-lime-50 text-lime-800 ring-1 ring-lime-200',
        pengendalian_hama: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
        panen: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
        pengamatan: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
    }[type] || 'bg-slate-100 text-slate-700';
}

export function getActivityStatusBadgeClass(status) {
    return status === 'selesai'
        ? 'bg-emerald-100 text-emerald-800'
        : 'bg-amber-100 text-amber-800';
}

export function getWaterNeedBadgeClass(waterNeed) {
    return {
        rendah: 'bg-stone-100 text-stone-700',
        sedang: 'bg-sky-100 text-sky-800',
        tinggi: 'bg-blue-100 text-blue-800',
    }[waterNeed] || 'bg-slate-100 text-slate-700';
}
