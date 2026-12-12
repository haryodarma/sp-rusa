import React from 'react';
import { Search, X } from 'lucide-react';

const selectClass =
  'w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500';

/**
 * Toolbar pencarian + filter untuk tabel admin.
 * filters: [{ key, label, value, onChange, options: [{ value, label }], allLabel }]
 */
const TableToolbar = ({
  search,
  onSearch,
  placeholder = 'Cari...',
  filters = [],
  shown,
  total,
  onReset,
}) => {
  const isActive = search !== '' || filters.some(f => f.value !== '');

  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-end gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={e => onSearch(e.target.value)}
            placeholder={placeholder}
            aria-label="Cari"
            className="w-full h-10 pl-9 pr-9 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearch('')}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {filters.map(f => (
          <div key={f.key} className="lg:w-56">
            <label className="block text-xs font-medium text-slate-500 mb-1">{f.label}</label>
            <select value={f.value} onChange={e => f.onChange(e.target.value)} className={selectClass}>
              <option value="">{f.allLabel || 'Semua'}</option>
              {f.options.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>
          Menampilkan <span className="font-semibold text-slate-700">{shown}</span> dari {total} data
        </span>
        {isActive && (
          <button type="button" onClick={onReset} className="text-emerald-600 hover:underline font-medium">
            Reset filter
          </button>
        )}
      </div>
    </div>
  );
};

export default TableToolbar;
