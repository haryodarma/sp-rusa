import React, { useState, useEffect } from 'react';
import { adminService } from '../../../api/adminService';
import { Loader2 } from 'lucide-react';
import TableToolbar from '../../../components/TableToolbar';
import Pagination from '../../../components/Pagination';
import { useClientPaging, matchesText } from '../../../hooks/useClientPaging';

const UserSymptomList = () => {
  const [userSymptoms, setUserSymptoms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [filterSymptom, setFilterSymptom] = useState('');
  const [filterCf, setFilterCf] = useState('');

  const fetchUserSymptoms = async () => {
    setIsLoading(true);
    try {
      setUserSymptoms(await adminService.getUserSymptoms());
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserSymptoms();
  }, []);

  const symptomName = (us) => us.symptom?.name || `Gejala #${us.symptom_id}`;

  // Opsi filter diambil dari data yang ada
  const symptomOptions = [...new Map(userSymptoms.map(us => [String(us.symptom_id), symptomName(us)])).entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
  const cfOptions = [...new Set(userSymptoms.map(us => String(us.cf)))]
    .sort((a, b) => parseFloat(b) - parseFloat(a))
    .map(v => ({ value: v, label: v }));

  const filteredUserSymptoms = userSymptoms.filter(us =>
    (!filterSymptom || String(us.symptom_id) === filterSymptom) &&
    (!filterCf || String(us.cf) === filterCf) &&
    matchesText(search, symptomName(us), us.prediction_id, us.id)
  );
  const { page, totalPages, pageItems, setPage } = useClientPaging(
    filteredUserSymptoms,
    `${search}|${filterSymptom}|${filterCf}`
  );

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-emerald-600" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Gejala yang Dialami User</h2>
        <p className="text-sm text-slate-500">Monitoring rekam medis input gejala yang dipilih oleh pengguna (Read-Only).</p>
      </div>

      <TableToolbar
        search={search}
        onSearch={setSearch}
        placeholder="Cari gejala atau Prediction ID..."
        filters={[
          { key: 'symptom', label: 'Gejala', value: filterSymptom, onChange: setFilterSymptom, allLabel: 'Semua Gejala', options: symptomOptions },
          { key: 'cf', label: 'CF User', value: filterCf, onChange: setFilterCf, allLabel: 'Semua Nilai CF', options: cfOptions },
        ]}
        shown={filteredUserSymptoms.length}
        total={userSymptoms.length}
        onReset={() => { setSearch(''); setFilterSymptom(''); setFilterCf(''); }}
      />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-sm text-slate-600 font-semibold uppercase tracking-wider">
              <th className="p-4 pl-6 w-16">ID</th>
              <th className="p-4">Gejala</th>
              <th className="p-4">Tingkat Keyakinan (CF User)</th>
              <th className="p-4">Prediction ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-8 text-center text-slate-400">{userSymptoms.length === 0 ? 'Tidak ada data gejala user.' : 'Tidak ada data yang cocok dengan pencarian/filter.'}</td>
              </tr>
            ) : (
              pageItems.map((us) => (
                <tr key={us.id} className="hover:bg-slate-50">
                  <td className="p-4 pl-6 font-medium text-slate-500">#{us.id}</td>
                  <td className="p-4 font-semibold text-slate-900">{symptomName(us)}</td>
                  <td className="p-4 text-slate-600 font-medium">{us.cf}</td>
                  <td className="p-4 text-emerald-600 font-semibold">#{us.prediction_id}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={filteredUserSymptoms.length}
          shown={pageItems.length}
          onChange={setPage}
        />

      </div>
    </div>
  );
};

export default UserSymptomList;
