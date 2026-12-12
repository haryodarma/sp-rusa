import React from 'react';
import { AlertTriangle } from 'lucide-react';

const f4 = (n) => (n === null || n === undefined ? '-' : Number(n).toFixed(4));
const pct = (n) => `${(Number(n) * 100).toFixed(2)}%`;

const Th = ({ children, className = '' }) => (
  <th className={`px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500 ${className}`}>{children}</th>
);
const Td = ({ children, className = '' }) => (
  <td className={`px-3 py-2 text-sm text-slate-700 ${className}`}>{children}</td>
);

const Table = ({ head, children }) => (
  <div className="overflow-x-auto rounded-xl border border-slate-200">
    <table className="w-full text-left border-collapse">
      <thead className="bg-slate-50 border-b border-slate-200">
        <tr>{head}</tr>
      </thead>
      <tbody className="divide-y divide-slate-100">{children}</tbody>
    </table>
  </div>
);

const Formula = ({ children }) => (
  <code className="px-2 py-0.5 bg-slate-100 rounded text-xs text-slate-700 font-mono">{children}</code>
);

const BpaTable = ({ items }) => (
  <Table head={<><Th>Himpunan</Th><Th className="text-right">Nilai massa</Th></>}>
    {items.map((b, i) => (
      <tr key={i}>
        <Td className="font-medium">{b.label}</Td>
        <Td className="text-right font-mono">{f4(b.mass)}</Td>
      </tr>
    ))}
  </Table>
);

const SectionTitle = ({ n, title, children }) => (
  <div className="mb-4">
    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
      <span className="w-7 h-7 rounded-full bg-emerald-600 text-white text-sm flex items-center justify-center">{n}</span>
      {title}
    </h3>
    {children && <p className="text-sm text-slate-500 mt-1">{children}</p>}
  </div>
);

const DetailPerhitungan = ({ data }) => {
  const { langkah_cf: langkahCf, langkah_kombinasi: langkahKombinasi, bpa_gabungan: bpaGabungan } = data;

  return (
    <div className="space-y-10">
      {/* Rumus */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 text-sm text-slate-700 space-y-1.5">
        <p className="font-semibold text-emerald-800">Rumus yang dipakai</p>
        <p>CF Pakar = <Formula>MB − MD</Formula></p>
        <p>CF Akhir = <Formula>CF Pakar × CF User</Formula> (nilai perkalian CF)</p>
        <p>BPA himpunan penyakit = <Formula>rata-rata CF Akhir semua penyakit pada gejala itu</Formula></p>
        <p>Theta (Θ) = <Formula>1 − BPA himpunan penyakit</Formula> (bagian yang belum pasti)</p>
        <p>Konflik K = <Formula>jumlah perkalian massa yang irisannya kosong</Formula>, normalisasi = <Formula>massa ÷ (1 − K)</Formula></p>
      </div>

      {/* Langkah 1 */}
      <section>
        <SectionTitle n="1" title="Perhitungan CF setiap penyakit dari tiap gejala">
          Setiap gejala yang dipilih diubah menjadi satu BPA: himpunan penyakit terkait dan Θ.
        </SectionTitle>

        <div className="space-y-5">
          {langkahCf.map((g, idx) => (
            <div key={g.symptom_id} className="border border-slate-200 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h4 className="font-bold text-slate-900">
                  Gejala {idx + 1}: {g.symptom_name}
                </h4>
                <span className="text-sm text-slate-600">
                  CF User: <span className="font-bold text-emerald-700">{f4(g.cf_user)}</span>
                </span>
              </div>

              {!g.ada_relasi ? (
                <p className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-xl p-3">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Gejala ini tidak punya aturan pakar, sehingga tidak ikut dihitung.
                </p>
              ) : (
                <>
                  <Table
                    head={
                      <>
                        <Th>Penyakit</Th>
                        <Th className="text-right">MB</Th>
                        <Th className="text-right">MD</Th>
                        <Th className="text-right">CF Pakar<br /><span className="normal-case font-normal">(MB − MD)</span></Th>
                        <Th className="text-right">CF User</Th>
                        <Th className="text-right">CF Akhir<br /><span className="normal-case font-normal">(Pakar × User)</span></Th>
                      </>
                    }
                  >
                    {g.aturan.map(a => (
                      <tr key={a.disease_id}>
                        <Td className="font-medium">{a.disease_name}</Td>
                        <Td className="text-right font-mono">{f4(a.mb)}</Td>
                        <Td className="text-right font-mono">{f4(a.md)}</Td>
                        <Td className="text-right font-mono">{f4(a.cf_pakar)}</Td>
                        <Td className="text-right font-mono">{f4(a.cf_user)}</Td>
                        <Td className="text-right font-mono font-bold text-emerald-700">{f4(a.cf_akhir)}</Td>
                      </tr>
                    ))}
                  </Table>

                  <div className="mt-3 grid sm:grid-cols-2 gap-3 text-sm">
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <p className="text-slate-500">
                        Rata-rata CF Akhir = {f4(g.total_cf)} ÷ {g.jumlah_aturan}
                      </p>
                      <p className="font-semibold text-slate-800 mt-1">
                        BPA {g.focal_label} = <span className="font-mono text-emerald-700">{f4(g.mass_focal)}</span>
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <p className="text-slate-500">Θ = 1 − {f4(g.mass_focal)}</p>
                      <p className="font-semibold text-slate-800 mt-1">
                        BPA Θ = <span className="font-mono text-emerald-700">{f4(g.mass_theta)}</span>
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Langkah 2 */}
      <section>
        <SectionTitle n="2" title="Kombinasi Dempster-Shafer">
          {langkahKombinasi.length === 0
            ? 'Hanya ada satu BPA, jadi tidak ada proses penggabungan.'
            : 'BPA digabung satu per satu. Hasil gabungan sebelumnya menjadi M1 untuk gejala berikutnya.'}
        </SectionTitle>

        <div className="space-y-6">
          {langkahKombinasi.map(k => (
            <div key={k.langkah} className="border border-slate-200 rounded-2xl p-5 space-y-4">
              <h4 className="font-bold text-slate-900">
                Penggabungan {k.langkah}: {k.label_m1} ⊕ {k.label_m2}
              </h4>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-600 mb-2">{k.label_m1}</p>
                  <BpaTable items={k.m1} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-600 mb-2">{k.label_m2}</p>
                  <BpaTable items={k.m2} />
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-600 mb-2">Perkalian setiap pasangan & irisannya</p>
                <Table
                  head={
                    <>
                      <Th>{k.label_m1}</Th>
                      <Th>{k.label_m2}</Th>
                      <Th className="text-right">Massa 1</Th>
                      <Th className="text-right">Massa 2</Th>
                      <Th className="text-right">Perkalian</Th>
                      <Th>Irisan</Th>
                    </>
                  }
                >
                  {k.pasangan.map((p, i) => (
                    <tr key={i} className={p.konflik ? 'bg-red-50' : ''}>
                      <Td>{p.f1}</Td>
                      <Td>{p.f2}</Td>
                      <Td className="text-right font-mono">{f4(p.mass1)}</Td>
                      <Td className="text-right font-mono">{f4(p.mass2)}</Td>
                      <Td className="text-right font-mono font-semibold">{f4(p.perkalian)}</Td>
                      <Td className={p.konflik ? 'text-red-600 font-semibold' : 'font-medium'}>{p.irisan}</Td>
                    </tr>
                  ))}
                </Table>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-600 mb-2">Jumlah massa per irisan (sebelum normalisasi)</p>
                  <BpaTable items={k.hasil_sementara} />
                </div>
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-sm space-y-1.5 self-start">
                  <p className="text-slate-700">
                    Konflik K = <span className="font-mono font-bold text-red-600">{f4(k.konflik_k)}</span>
                  </p>
                  <p className="text-slate-700">
                    Pembagi = 1 − K = <span className="font-mono font-bold">{f4(k.pembagi)}</span>
                  </p>
                  {k.pembagi === 0 && (
                    <p className="text-red-600 font-semibold">Konflik total, normalisasi dilewati.</p>
                  )}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-600 mb-2">Hasil setelah normalisasi (massa ÷ pembagi)</p>
                <BpaTable items={k.hasil} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Langkah 3 */}
      <section>
        <SectionTitle n="3" title="BPA gabungan akhir (tanpa filter)">
          Semua himpunan hasil penggabungan, termasuk himpunan beberapa penyakit dan Θ. Ranking hanya mengambil himpunan satu penyakit.
        </SectionTitle>
        <Table
          head={
            <>
              <Th>Himpunan</Th>
              <Th className="text-right">Jumlah penyakit</Th>
              <Th className="text-right">Massa</Th>
              <Th className="text-right">Persentase</Th>
              <Th>Masuk ranking?</Th>
            </>
          }
        >
          {bpaGabungan.map((b, i) => {
            const masuk = !b.is_theta && b.jumlah_penyakit === 1;
            return (
              <tr key={i} className={masuk ? '' : 'bg-slate-50/60'}>
                <Td className="font-medium">{b.label}</Td>
                <Td className="text-right">{b.is_theta ? '-' : b.jumlah_penyakit}</Td>
                <Td className="text-right font-mono">{f4(b.mass)}</Td>
                <Td className="text-right font-mono">{pct(b.mass)}</Td>
                <Td>
                  {masuk ? (
                    <span className="text-emerald-700 font-semibold">Ya</span>
                  ) : (
                    <span className="text-slate-400">Tidak</span>
                  )}
                </Td>
              </tr>
            );
          })}
        </Table>
      </section>
    </div>
  );
};

export default DetailPerhitungan;
