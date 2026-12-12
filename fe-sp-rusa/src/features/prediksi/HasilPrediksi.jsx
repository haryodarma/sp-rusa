import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { Loader2, CheckCircle, AlertCircle, ArrowLeft, Trophy, Calculator, ChevronUp } from 'lucide-react';
import DetailPerhitungan from './DetailPerhitungan';

const MAX_RANKING = 5;

const HasilPrediksiContent = () => {
  const { id } = useParams();
  const location = useLocation();
  // Ranking hanya dikirim saat prediksi baru dibuat (lewat router state)
  const ranking = (location.state?.ranking || []).slice(0, MAX_RANKING);
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Detail perhitungan (diambil saat tombol ditekan)
  const [showDetail, setShowDetail] = useState(false);
  const [detail, setDetail] = useState(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const toggleDetail = async () => {
    const next = !showDetail;
    setShowDetail(next);
    if (next && !detail) {
      setIsDetailLoading(true);
      setDetailError('');
      try {
        const response = await axiosInstance.get(`/api/predictions/${id}/calculation`);
        setDetail(response.data.data);
      } catch {
        setDetailError('Gagal memuat detail perhitungan.');
      } finally {
        setIsDetailLoading(false);
      }
    }
  };

  useEffect(() => {
    const fetchPrediction = async () => {
      try {
        const response = await axiosInstance.get(`/api/predictions/${id}`);
        setPrediction(response.data.data);
      } catch (err) {
        setError('Gagal memuat hasil prediksi. Data mungkin tidak ditemukan.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPrediction();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  if (error || !prediction) {
    return (
      <div className="bg-red-50 p-6 rounded-2xl flex flex-col items-center text-center max-w-md mx-auto">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-red-700 mb-2">Terjadi Kesalahan</h2>
        <p className="text-red-600 mb-6">{error}</p>
        <Link to="/prediksi" className="text-emerald-600 font-semibold hover:underline">
          Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  const cfPercentage = prediction.cf ? (prediction.cf * 100).toFixed(2) : 0;
  
  return (
    <div className={showDetail ? 'max-w-5xl mx-auto' : 'max-w-3xl mx-auto'}>
      <div className="mb-6">
        <Link to="/prediksi" className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </Link>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
        <div className="flex flex-col items-center text-center border-b border-slate-100 pb-8 mb-8">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Hasil Diagnosis</h1>
          <p className="text-slate-500">ID Prediksi: #{prediction.id}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Penyakit Terdeteksi</h3>
            <div className="text-2xl font-bold text-slate-900 mb-4">
              {prediction.disease ? prediction.disease.name : 'Tidak dapat disimpulkan'}
            </div>
            
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Tingkat Keyakinan</h3>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black text-emerald-600">{cfPercentage}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2.5 mt-4 overflow-hidden">
              <div 
                className="bg-emerald-500 h-2.5 rounded-full" 
                style={{ width: `${cfPercentage}%` }}
              ></div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-4">Saran Penanganan</h3>
            <div className="prose prose-emerald prose-sm text-slate-600">
              {prediction.disease && prediction.disease.handling ? (
                <p>{prediction.disease.handling}</p>
              ) : (
                <p className="italic">Tidak ada saran penanganan spesifik yang tersedia untuk hasil ini.</p>
              )}
            </div>

            <h3 className="text-lg font-bold text-slate-900 mt-8 mb-4">Gejala yang Dipilih</h3>
            <ul className="space-y-2">
              {prediction.user_symptoms && prediction.user_symptoms.length > 0 ? (
                prediction.user_symptoms.map(us => (
                  <li key={us.id} className="flex gap-2 text-sm text-slate-600">
                    <span className="text-emerald-500">•</span>
                    {us.symptom ? us.symptom.name : `Gejala ID ${us.symptom_id}`}
                  </li>
                ))
              ) : (
                <li className="text-slate-500 italic text-sm">Tidak ada gejala yang tercatat</li>
              )}
            </ul>
          </div>
        </div>

        {ranking.length > 0 && (
          <div className="mt-8 pt-8 border-t border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              Ranking Kemungkinan Penyakit (Top {MAX_RANKING})
            </h3>
            <ol className="space-y-3">
              {ranking.map((item, idx) => {
                const isTop = idx === 0;
                return (
                  <li
                    key={item.disease_id}
                    className={
                      isTop
                        ? 'p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50 shadow-sm'
                        : 'p-4 rounded-2xl border border-slate-200 bg-white'
                    }
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={
                          isTop
                            ? 'w-9 h-9 shrink-0 rounded-full bg-emerald-600 text-white flex items-center justify-center'
                            : 'w-9 h-9 shrink-0 rounded-full bg-slate-100 text-slate-500 font-bold flex items-center justify-center'
                        }
                      >
                        {isTop ? <Trophy className="w-5 h-5" /> : idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className={isTop ? 'font-extrabold text-emerald-800' : 'font-semibold text-slate-700'}>
                          {item.disease}
                          {isTop && (
                            <span className="ml-2 text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                              Terbaik
                            </span>
                          )}
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2 mt-2 overflow-hidden">
                          <div
                            className={isTop ? 'bg-emerald-500 h-2 rounded-full' : 'bg-slate-400 h-2 rounded-full'}
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                      <span className={isTop ? 'text-xl font-black text-emerald-600' : 'font-bold text-slate-600'}>
                        {item.percentage}%
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={toggleDetail}
          className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100 transition-colors"
        >
          {showDetail ? <ChevronUp className="w-5 h-5" /> : <Calculator className="w-5 h-5" />}
          {showDetail ? 'Sembunyikan Detail Perhitungan' : 'Lihat Detail Perhitungan'}
        </button>

        {showDetail && (
          <div className="mt-6 bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-6">Detail Perhitungan</h2>
            {isDetailLoading && (
              <div className="flex justify-center py-10">
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
              </div>
            )}
            {detailError && <p className="text-red-600">{detailError}</p>}
            {detail && <DetailPerhitungan data={detail} />}
          </div>
        )}
      </div>
    </div>
  );
};

// key={id}: state (termasuk detail perhitungan) di-reset saat pindah ke prediksi lain
const HasilPrediksi = () => {
  const { id } = useParams();
  return <HasilPrediksiContent key={id} />;
};

export default HasilPrediksi;
