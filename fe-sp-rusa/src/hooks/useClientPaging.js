import { useState } from 'react';

/**
 * Pagination sisi klien. Halaman otomatis kembali ke 1 saat `resetKey`
 * (mis. gabungan search + filter) berubah.
 */
export const useClientPaging = (items, resetKey = '', pageSize = 10) => {
  const [state, setState] = useState({ page: 1, key: resetKey });

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const requested = state.key === resetKey ? state.page : 1;
  const page = Math.min(requested, totalPages);

  return {
    page,
    totalPages,
    pageItems: items.slice((page - 1) * pageSize, page * pageSize),
    setPage: (p) => setState({ page: p, key: resetKey }),
  };
};

export const matchesText = (query, ...fields) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some(f => String(f ?? '').toLowerCase().includes(q));
};
