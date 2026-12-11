<div align="center">

# YKS Puan, Net, OBP ve YÖK Barajı Hesaplama

**ÖSYM katsayılarıyla TYT, AYT, YDT net/puan tahmini, kırık OBP telafi hesabı ve 7 resmi YÖK başarı sırası barajı kontrolü için sıfır bağımlılıklı JavaScript / TypeScript kütüphanesi.**

[![License: MIT](https://img.shields.io/badge/License-MIT-2563eb.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-10b981.svg)](./package.json)
[![TypeScript Ready](https://img.shields.io/badge/TypeScript-Ready-3178c6.svg)](./index.d.ts)
[![Node Version](https://img.shields.io/badge/Node-%3E%3D16.0-0f3d64.svg)](./package.json)
[![Canlı Demo](https://img.shields.io/badge/Canl%C4%B1%20Demo-netledim.com%2Faraclar-0284c7.svg)](https://netledim.com/araclar)

[Özellikler](#özellikler) · [Kimler Kullanabilir?](#kimler-yararlanabilir-ve-nerelerde-kullanılır) · [Hızlı Başlangıç](#hızlı-başlangıç) · [API Referansı](#api-referansı) · [YÖK Barajları](#resmi-yök-başarı-sırası-barajları) · [Canlı Araçlar](#canlı-web-araçları-netledim)

</div>

---

## Neden `yks-puan-hesaplama`?

Türkiye'de YKS (TYT, AYT, YDT) puan ve baraj hesaplama formülleri çoğu projede dağınık, güncel olmayan veya kırık OBP gibi kritik uç durumları atlayan kodlarla yeniden yazılıyor. `yks-puan-hesaplama`, bu hesaplama çekirdeğini **tek dosyada, sıfır dış bağımlılıkla ve tam TypeScript tip desteğiyle** sunar.

> **Kod yazmadan hemen hesaplamak ister misiniz?** Canlı YÖK Atlas verileriyle entegre ücretsiz tarayıcı sürümü için [Netledim YKS Araçları](https://netledim.com/araclar) sayfasını kullanabilirsiniz.

---

## Özellikler

| Modül | Fonksiyon | Açıklama |
| :--- | :--- | :--- |
| **Net Hesabı** | `calculateNet(d, y)` | ÖSYM'nin 4 yanlış 1 doğruyu götürür kuralıyla kesin net hesabı |
| **OBP Hesabı** | `calculateObp(diploma, isBroken)` | 50–100 diploma notundan 0.12 normal ve 0.06 kırık OBP yerleşme katkısı |
| **Kırık OBP Telafisi** | `calculateBrokenObpDeficit(diploma)` | Kırık OBP kaynaklı puan kaybı ve kapatmak için gereken yaklaşık TYT/AYT neti |
| **YKS Puan Tahmini** | `estimateYksScores(input)` | TYT, SAY, EA, SÖZ ve DİL ham + OBP eklenmiş yerleştirme puanı tahmini |
| **YÖK Baraj Kontrolü** | `checkRankLimit(key, rank)` | Tıp, Diş, Eczacılık, Hukuk, Mimarlık, Mühendislik ve Öğretmenlik baraj kontrolü |

---

## Kimler Yararlanabilir ve Nerelerde Kullanılır?

- **Eğitim Teknolojileri (EdTech) & Girişimler:** YKS hazırlık platformlarında, deneme takip uygulamalarında ve tercih simülatörlerinde hazır hesaplama motoru olarak.
- **Dershane, Etüt Merkezi ve Lise Web Siteleri:** Öğrenci portalına veya rehberlik sayfasına "TYT/AYT Puan Hesapla" ve "Kırık OBP Ne Kadar Götürür?" araçları eklemek için.
- **YKS Koçları ve Rehberlik Uzmanları:** Öğrencilerin hedef sıralama ve baraj uygunluklarını otomatik raporlayan tablo/otomasyon script'lerinde.
- **Bağımsız Geliştiriciler & Öğrenci Projeleri:** Discord/Telegram botları, Chrome eklentileri, React/Next.js veya React Native mobil uygulamalarında doğrudan import ederek.

---

## Hızlı Başlangıç

### Kurulum

```bash
git clone https://github.com/netledim/yks-puan-hesaplama.git
cd yks-puan-hesaplama
npm test
```

### Örnek Kullanım (JavaScript / TypeScript)

```js
const {
  calculateNet,
  calculateObp,
  calculateBrokenObpDeficit,
  estimateYksScores,
  checkRankLimit,
} = require("./index");

// 1. ÖSYM 4 yanlış 1 doğru net hesabı
const turkceNet = calculateNet(36, 4); // 35

// 2. Normal ve Kırık OBP katkısı
const obp = calculateObp(90, false);
// -> { diplomaScore: 90, obp: 450, isBroken: false, placementBonus: 54 }

// 3. Kırık OBP telafi analizi
const deficit = calculateBrokenObpDeficit(90);
// -> { normalBonus: 54, brokenBonus: 27, pointLoss: 27, approxTytNetNeeded: 8.2, approxAytNetNeeded: 9 }

// 4. TYT + AYT ham ve yerleştirme puanı tahmini
const score = estimateYksScores({
  tyt: { turkce: 34, sosyal: 16, matematik: 32, fen: 17 },
  ayt: { matematik: 34, fizik: 12, kimya: 11, biyoloji: 11 },
  diplomaScore: 92,
  isBrokenObp: false,
});
console.log(score.placement.say);

// 5. Resmi YÖK başarı sırası barajı kontrolü
const tipKontrol = checkRankLimit("tip", 42000);
// -> { name: "Tıp", scoreType: "SAY", maxRank: 50000, rank: 42000, isEligible: true, gap: 0 }
```

---

## API Referansı

### `calculateNet(correct, wrong = 0)`
- **Parametreler:** `correct` (doğru sayısı), `wrong` (yanlış sayısı)
- **Dönüş:** `number` (2 ondalık basamağa yuvarlanmış net)

### `calculateObp(diplomaScore, isBroken = false)`
- **Parametreler:** `diplomaScore` (`50–100` arası diploma notu), `isBroken` (bir önceki yıl yerleştiyse `true`)
- **Dönüş:** `{ diplomaScore, obp, isBroken, placementBonus }`

### `calculateBrokenObpDeficit(diplomaScore)`
- **Dönüş:** `{ normalBonus, brokenBonus, pointLoss, approxTytNetNeeded, approxAytNetNeeded }`

### `estimateYksScores(input)`
- **Parametreler:** `{ tyt, ayt, ydtNet, diplomaScore, isBrokenObp }`
- **Dönüş:** `{ obp, raw: { tyt, say, ea, soz, dil }, placement: { tyt, say, ea, soz, dil } }`

### `checkRankLimit(departmentKey, rank)`
- **Anahtarlar:** `"tip"`, `"dis_hekimligi"`, `"eczacilik"`, `"hukuk"`, `"mimarlik"`, `"muhendislik"`, `"ogretmenlik"`
- **Dönüş:** `{ name, scoreType, maxRank, rank, isEligible, gap }`

---

## Resmi YÖK Başarı Sırası Barajları

Kütüphane içinde sabit (`YOK_RANK_LIMITS`) olarak sunulan güncel YÖK taban sıralama barajları:

| Program | Puan Türü | Başarı Sırası Barajı | Canlı Taban Puanları |
| :--- | :---: | :---: | :--- |
| **Tıp** | SAY | İlk 50.000 | [Tıp Taban Puanları](https://netledim.com/bolumler/tip) |
| **Diş Hekimliği** | SAY | İlk 80.000 | [Diş Hekimliği Taban Puanları](https://netledim.com/bolumler/dis-hekimligi) |
| **Eczacılık** | SAY | İlk 100.000 | [Eczacılık Taban Puanları](https://netledim.com/bolumler/eczacilik) |
| **Hukuk** | EA | İlk 125.000 | [Hukuk Taban Puanları](https://netledim.com/bolumler/hukuk) |
| **Mimarlık** | SAY | İlk 250.000 | [Mimarlık Taban Puanları](https://netledim.com/bolumler/mimarlik) |
| **Mühendislik** | SAY | İlk 300.000 | [Bilgisayar Mühendisliği](https://netledim.com/bolumler/bilgisayar-muhendisligi) |
| **Öğretmenlik** | İlgili Puan | İlk 300.000 | [Tüm Bölümler](https://netledim.com/universiteler) |

---

## Canlı Web Araçları (Netledim)

Bu paketteki hesaplama motorunun canlı YÖK Atlas tabloları ve grafiklerle birleştirilmiş ücretsiz web sürümlerine aşağıdan ulaşabilirsiniz:

- **[YKS Net ve Puan Hesaplama](https://netledim.com/araclar/yks-net-hesaplama)** — TYT, AYT, YDT puan ve tahmini sıralama
- **[OBP ve Kırık OBP Simülatörü](https://netledim.com/araclar/obp-hesaplama)** — Diploma notu etkisi ve net telafi hesabı
- **[YKS Sıralama Barajları](https://netledim.com/araclar/siralama-barajlari)** — 7 meslek grubunun güncel baraj netleri
- **[YÖK Atlas Tercih Robotu](https://netledim.com/tercih-robotu)** — Üniversite, şehir, burs ve taban sıralama filtreleri
- **[Ücretsiz Sitene Ekle Widget'ları](https://netledim.com/sitene-ekle)** — YKS geri sayım, net hesaplama ve hedef sıralama iframe araçları
- **[Psikoloji Taban Puanları](https://netledim.com/bolumler/psikoloji)** — Tüm devlet ve vakıf psikoloji programları
- **[Üniversiteler Dizini](https://netledim.com/universiteler)** — Türkiye ve KKTC'deki tüm üniversitelerin güncel verileri

---

## Web Sitenize 1 Satırda YKS Geri Sayım Sayacı Ekleyin

Blogunuza, okul/rehberlik sayfanıza veya öğrenci portalınıza otomatik güncellenen **ücretsiz YKS Geri Sayım Widget'ı** eklemek için aşağıdaki kodu yapıştırmanız yeterlidir (canlı önizleme ve koyu tema seçenekleri: [netledim.com/sitene-ekle](https://netledim.com/sitene-ekle)):

```html
<iframe src="https://netledim.com/embed/yks-sayac" width="100%" height="240" frameborder="0" scrolling="no" style="border:none;overflow:hidden;max-width:440px;" title="YKS Canlı Geri Sayım Sayacı - Netledim"></iframe>
```

---

## Test ve Katkı

```bash
npm test
```

Yeni katsayı güncellemeleri, ek test senaryoları veya iyileştirmeler için Pull Request ve Issue açabilirsiniz.

## Lisans

Bu proje [MIT Lisansı](./LICENSE) altında [Netledim](https://netledim.com) tarafından açık kaynak olarak sunulmuştur.
