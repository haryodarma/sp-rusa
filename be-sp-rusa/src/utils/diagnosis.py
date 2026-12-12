"""Perhitungan diagnosis Certainty Factor + Dempster-Shafer beserta seluruh rinciannya.

Fungsi `hitung_diagnosis` dipakai oleh pembuatan prediksi (POST) dan endpoint
rincian perhitungan, sehingga angka yang ditampilkan selalu sama dengan yang
dipakai untuk menentukan diagnosis.
"""


def label_himpunan(himpunan, disease_map):
    """Nama himpunan penyakit, contoh: '{Antraks, Scabies}' atau 'Θ'."""
    if himpunan == "theta":
        return "Θ (semua penyakit)"
    nama = []
    for disease_id in himpunan:
        disease = disease_map.get(disease_id)
        nama.append(disease.name if disease else f"Penyakit #{disease_id}")
    nama.sort()
    return "{" + ", ".join(nama) + "}"


def _ambil_mass(item):
    return item["mass"]


def _urutkan_mass(daftar):
    return sorted(daftar, key=_ambil_mass, reverse=True)


def _bpa_ke_list(bpa, disease_map):
    hasil = []
    for focal_set, mass in bpa.items():
        hasil.append({
            "label": label_himpunan(focal_set, disease_map),
            "is_theta": focal_set == "theta",
            "jumlah_penyakit": 0 if focal_set == "theta" else len(focal_set),
            "mass": mass,
        })
    return _urutkan_mass(hasil)


def hitung_diagnosis(user_symptoms, expert_symptoms, disease_map, symptom_map):
    """
    user_symptoms   : list of (symptom_id, cf_user)
    expert_symptoms : list ExpertSymptom (mb, md, disease_id, symptom_id)
    disease_map     : {disease_id: Disease}
    symptom_map     : {symptom_id: Symptom}
    """
    langkah_cf = []
    daftar_bpa = []

    # --- Langkah 1: CF per gejala -> BPA (focal set + theta) ---
    for symptom_id, cf_user in user_symptoms:
        symptom = symptom_map.get(symptom_id)
        relasi_db = [es for es in expert_symptoms if es.symptom_id == symptom_id]

        langkah = {
            "symptom_id": symptom_id,
            "symptom_name": symptom.name if symptom else f"Gejala #{symptom_id}",
            "cf_user": cf_user,
            "aturan": [],
            "ada_relasi": len(relasi_db) > 0,
        }

        if len(relasi_db) > 0:
            focal_set_list = []
            total_cf = 0.0

            for relasi in relasi_db:
                disease = disease_map.get(relasi.disease_id)
                cf_pakar = relasi.mb - relasi.md
                cf_akhir = cf_pakar * cf_user

                langkah["aturan"].append({
                    "disease_id": relasi.disease_id,
                    "disease_name": disease.name if disease else f"Penyakit #{relasi.disease_id}",
                    "mb": relasi.mb,
                    "md": relasi.md,
                    "cf_pakar": cf_pakar,
                    "cf_user": cf_user,
                    "cf_akhir": cf_akhir,
                })
                focal_set_list.append(relasi.disease_id)
                total_cf += cf_akhir

            # Rata-rata CF akhir sebagai nilai BPA focal set
            mass_focal = total_cf / len(relasi_db)
            mass_theta = 1.0 - mass_focal
            focal_set = frozenset(focal_set_list)

            langkah["total_cf"] = total_cf
            langkah["jumlah_aturan"] = len(relasi_db)
            langkah["mass_focal"] = mass_focal
            langkah["mass_theta"] = mass_theta
            langkah["focal_label"] = label_himpunan(focal_set, disease_map)

            daftar_bpa.append({focal_set: mass_focal, "theta": mass_theta})

        langkah_cf.append(langkah)

    if len(daftar_bpa) == 0:
        return {"langkah_cf": langkah_cf, "langkah_kombinasi": [], "bpa_gabungan": [], "ranking": []}

    # --- Langkah 2: Kombinasi Dempster-Shafer ---
    langkah_kombinasi = []
    bpa_gabungan = daftar_bpa[0]

    for i in range(1, len(daftar_bpa)):
        m1 = bpa_gabungan
        m2 = daftar_bpa[i]

        hasil_sementara = {}
        conflict_K = 0.0
        pasangan = []

        for focal1, mass1 in m1.items():
            for focal2, mass2 in m2.items():
                perkalian = mass1 * mass2

                if focal1 == "theta" and focal2 == "theta":
                    irisan = "theta"
                elif focal1 == "theta":
                    irisan = focal2
                elif focal2 == "theta":
                    irisan = focal1
                else:
                    irisan = focal1.intersection(focal2)

                konflik = irisan != "theta" and len(irisan) == 0

                pasangan.append({
                    "f1": label_himpunan(focal1, disease_map),
                    "f2": label_himpunan(focal2, disease_map),
                    "mass1": mass1,
                    "mass2": mass2,
                    "perkalian": perkalian,
                    "irisan": "∅ (konflik)" if konflik else label_himpunan(irisan, disease_map),
                    "konflik": konflik,
                })

                if konflik:
                    conflict_K += perkalian
                else:
                    if irisan not in hasil_sementara:
                        hasil_sementara[irisan] = 0.0
                    hasil_sementara[irisan] += perkalian

        pembagi = 1.0 - conflict_K
        hasil_normalisasi = {}

        if pembagi == 0:
            # Hindari division by zero jika conflict 100%
            hasil_normalisasi = hasil_sementara
        else:
            for irisan, mass in hasil_sementara.items():
                hasil_normalisasi[irisan] = mass / pembagi

        langkah_kombinasi.append({
            "langkah": i,
            "label_m1": "M1" if i == 1 else f"M1..{i}",
            "label_m2": f"M{i + 1}",
            "m1": _bpa_ke_list(m1, disease_map),
            "m2": _bpa_ke_list(m2, disease_map),
            "pasangan": pasangan,
            "hasil_sementara": _bpa_ke_list(hasil_sementara, disease_map),
            "konflik_k": conflict_K,
            "pembagi": pembagi,
            "hasil": _bpa_ke_list(hasil_normalisasi, disease_map),
        })

        bpa_gabungan = hasil_normalisasi

    # --- Ranking: hanya focal set tunggal (1 penyakit) ---
    ranking = []
    for focal_set, mass in bpa_gabungan.items():
        if focal_set != "theta" and len(focal_set) == 1:
            disease_id = list(focal_set)[0]
            disease_info = disease_map.get(disease_id)
            if disease_info:
                ranking.append({
                    "disease_id": disease_id,
                    "disease": disease_info.name,
                    "handling": disease_info.handling,
                    "mass": round(mass, 4),
                    "percentage": round(mass * 100, 2),
                })
    ranking = _urutkan_mass(ranking)

    return {
        "langkah_cf": langkah_cf,
        "langkah_kombinasi": langkah_kombinasi,
        "bpa_gabungan": _bpa_ke_list(bpa_gabungan, disease_map),  # tanpa filter satu penyakit
        "ranking": ranking,
    }
