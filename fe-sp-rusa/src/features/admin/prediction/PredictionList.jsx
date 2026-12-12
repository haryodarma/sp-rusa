import React, { useState, useEffect } from 'react';
import { adminService } from '../../../api/adminService';
import { Loader2, Eye } from 'lucide-react';
import TableToolbar from '../../../components/TableToolbar';
import Pagination from '../../../components/Pagination';
import { useClientPaging, matchesText } from '../../../hooks/useClientPaging';
import { useNavigate } from 'react-router-dom';

const PredictionList = () => {
  const [predictions, setPredictions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [filterDisease, setFilterDisease] = useState('');
  const [filterDeer, setFilterDeer] = useState('');

  const fetchPredictions = async () => {
    setIsLoading(true);
    try {
      setPredictions(await adminService.getPredictions());
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  const deerName = (p) => p.deer?.name || `Rusa #${p.deer_id}`;
  const userName = (p) => p.user?.name || `User #${p.user_id}`;

  const diseaseOptions = [
    ...[...new Map(predictions.filter(p => p.disease).map(p => [String(p.disease.id), p.disease.name])).entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label)),
    { value: 'none', label: 'Tidak terdeteksi' },
  ];
  const deerOptions = [...new Map(predictions.map(p => [String(p.deer_id), deerName(p)])).entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));

  const filteredPredictions = predictions.filter(p =>
    (!filterDisease || (filterDisease === 'none' ? !p.disease : String(p.disease?.id) === filterDisease)) &&
    (!filterDeer || String(p.deer_id) === filterDeer) &&
    matchesText(search, p.id, deerName(p), p.disease?.name, userName(p), p.user?.email)
  );
  const { page, totalPages, pageItems, setPage } = useClientPaging(
    filteredPredictions,
    `${search}|${filterDisease}|${filterDeer}`
  );

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-emerald-600" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Riwayat Prediksi & Diagnosis</h2>
        <p className="text-sm text-slate-500">Daftar rekam medis dan hasil diagnosis penyakit rusa (Read-Only).</p>
      </div>

      <TableToolbar
        search={search}
        onSearch={setSearch}
        placeholder="Cari ID, rusa, penyakit, atau user..."
        filters={[
          { key: 'disease', label: 'Hasil Diagnosis', value: filterDisease, onChange: setFilterDisease, allLabel: 'Semua Hasil', options: diseaseOptions },
          { key: 'deer', label: 'Rusa', value: filterDeer, onChange: setFilterDeer, allLabel: 'Semua Rusa', options: deerOptions },
        ]}
        shown={filteredPredictions.length}
        total={predictions.length}
        onReset={() => { setSearch(''); setFilterDisease(''); setFilterDeer(''); }}
      />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-sm text-slate-600 font-semibold uppercase tracking-wider">
              <th className="p-4 pl-6 w-16">ID</th>
              <th className="p-4">Rusa</th>
              <th className="p-4">Hasil Diagnosis</th>
              <th className="p-4">Tingkat Kepastian (CF/Mass)</th>
              <th className="p-4">User Penguji</th>
              <th className="p-4 text-right pr-6 w-32">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-400">{predictions.length === 0 ? 'Tidak ada riwayat prediksi.' : 'Tidak ada data yang cocok dengan pencarian/filter.'}</td>
              </tr>
            ) : (
              pageItems.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-4 pl-6 font-medium text-slate-500">#{p.id}</td>
                  <td className="p-4 font-semibold text-slate-900">{deerName(p)}</td>
                  <td className="p-4">
                    {p.disease ? (
                      <span className="text-slate-950 font-semibold">{p.disease.name}</span>
                    ) : (
                      <span className="text-slate-400 italic">Tidak terdeteksi</span>
                    )}
                  </td>
                  <td className="p-4 font-medium text-emerald-600">
                    {p.cf !== null && p.cf !== undefined ? `${(p.cf * 100).toFixed(2)}%` : '-'}
                  </td>
                  <td className="p-4 text-slate-600">{userName(p)}</td>
                  <td className="p-4 pr-6 text-right">
                    <button
                      onClick={() => navigate(`/admin/predictions/${p.id}`)}
                      className="p-2 text-slate-400 hover:text-emerald-600 bg-slate-50 hover:bg-emerald-50 rounded-lg transition-colors flex items-center gap-1.5 ml-auto text-xs font-semibold"
                    >
                      <Eye className="w-4 h-4" /> Detail
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={filteredPredictions.length}
          shown={pageItems.length}
          onChange={setPage}
        />

      </div>
    </div>
  );
};

export default PredictionList;
