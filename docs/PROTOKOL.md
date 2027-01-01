# Kuralların kaynağı

## Karşılıklı adlandırma (bin.2069)

| Kural | Makalede | Kodda |
|---|---|---|
| Seans başında çocuğun iyi bildiği 1–2 kolay görev | Uygulama güvenirliği bölümü | `BUILTIN.rt.warmup` |
| Seansta 5 deneme, 3 bilinen kart | Baseline, Reciprocal Tact Training | `BUILTIN.rt`, `plan` |
| İpucu düzeyi 4 → 3 → 2 → 1 → bağımsız | Table 2 | `BUILTIN.rt.steps` |
| Bir seans %100: ipucu azalt | Reciprocal Tact Training | `nextStep` |
| Art arda iki seans ≤ %40: ipucu artır | Reciprocal Tact Training | `nextStep` |
| Genelleme: art arda 2 seans ≥ %80 | Reciprocal Tact Training | `suggest` |
| İzleme: 3–4 hafta sonra, 3 seans | Reciprocal Tact Training | `suggest` |

## "Bu ne?" (bin.2046)

| Kural | Makalede | Kodda |
|---|---|---|
| Seansta 10 deneme: 7 EO, 3 AO; AO art arda gelmez | 3.2.1 | `BUILTIN.mfi`, `plan` |
| EO: 3 bilinen + 1 bilinmeyen, yeri değişir | 3.2.1 | `BUILTIN.mfi`, `plan` |
| 0 sn ipucuyla bir seans %100 → 5 sn bekleme | 3.2.1 | `nextStep` |
| Ölçüt: art arda 3 blok %100 (soru veya doğru ad) | 2.4, 3.2.5 | `nextStep` |
| 0 sn: bilgi + övgü; 5 sn: yalnız bilgi | 3.2.1 | `consequence` |
| Başlama düzeyinde hataya sonuç yok | 3.2.4 | `consequence` |
| Genelleme 1 seans; izleme 4 hafta sonra 3 seans | 3.2.6 | `suggest` |

## Yazara sorulacaklar

Bu soruların kısa hâli hoca portalında (`portal.html`, Makaleler > Yazara sorular) altı dilde yanıtlanabilir.

1. Karşılıklı adlandırmada ölçüt 2.3'te 3, 2.6'da 4 ardışık seans. Hangisi? (Uygulama: 4, ayarlanabilir.)
2. 7 EO + 3 AO deneme 7×3 + 3×4 = 33 bilinen kart ister; havuz 30 ve her kart bir kez gösterilir deniyor. Hangi kartlar tekrarlandı? (Uygulama: üç kart iki kez.)
3. "Bu ne?" yüzdesinin paydası 10 deneme mi, 7 EO denemesi mi? (Uygulama: 7; AO ayrı.)
4. Karşılıklı adlandırma öğretiminde yanlış tepkiden sonra ne yapıldı? (Uygulama: düzeltmeden sonraki deneme.)
5. Üç yoklamanın yalnız bazılarında bilinen kartlar kullanıldı mı? (Uygulama: hayır.)
6. Seans başındaki kolay görevler hangileriydi, sayısı 1 mi 2 mi? (Uygulama: 2, ayarlanabilir; atlanırsa kaydedilir.)
7. Konuşmayan çocuklar için uygulamadaki düğmeyle verilen yanıt, sözlü yanıtla aynı davranış sayılabilir mi?
8. Karşılıklı adlandırmanın Türkçe sözleri: "Ben bir … görüyorum" uygun mu? Kısmi ipucu "Ben bir…" mi olmalı?
9. "Bu ne?" (bin.2046): metin Karan için 8 öğretim seansı diyor, Şekil 1'de 9 nokta var (19-27. seanslar). Hangisi?
10. Aynı şekilde Murat'ın son üç seansı %90, %90, %100 okunuyor; ölçüt üç kez %100. Öğretim hangi kurala göre bitti?
11. İzleme seansları şekilde soru ve ad olarak ayrılmış (ör. %80 + %20). Metindeki "%100 korundu" ikisinin toplamı mı?
12. Çocuklar grupta, her biri kendi basamağında çalışabilir mi? İki makale de denemedi; uygulamada kayıt `group_size` ile işaretlenir.

13. Çocuk mola, bitti veya başka karta basabiliyor; seans sonrası ödülü ve bilinen en çok üç kartı seçebiliyor. Bunlar yönteminizi fazla değiştirir mi?
14. "Nerede?" ve "Kim?" örnek beceri olarak hazır (Sundberg ve ark., 2002). Aileler böyle kullanabilir mi, yoksa denemeler, sözler ya da yardım basamakları değişmeli mi?
