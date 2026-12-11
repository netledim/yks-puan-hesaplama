"use strict";

/**
 * Official YÖK success rank thresholds (başarı sırası barajları) for YKS placement.
 * @see https://netledim.com/araclar/siralama-barajlari
 */
const YOK_RANK_LIMITS = Object.freeze({
  tip: { name: "Tıp", scoreType: "SAY", maxRank: 50000 },
  dis_hekimligi: { name: "Diş Hekimliği", scoreType: "SAY", maxRank: 80000 },
  eczacilik: { name: "Eczacılık", scoreType: "SAY", maxRank: 100000 },
  hukuk: { name: "Hukuk", scoreType: "EA", maxRank: 125000 },
  mimarlik: { name: "Mimarlık", scoreType: "SAY", maxRank: 250000 },
  muhendislik: { name: "Mühendislik", scoreType: "SAY", maxRank: 300000 },
  ogretmenlik: { name: "Öğretmenlik", scoreType: "TYT/AYT/YDT", maxRank: 300000 },
});

/**
 * Calculates ÖSYM net score using the 4-wrong-cancels-1-correct rule.
 * @param {number} correct
 * @param {number} wrong
 * @returns {number}
 */
function calculateNet(correct, wrong = 0) {
  const d = Math.max(0, Number(correct) || 0);
  const y = Math.max(0, Number(wrong) || 0);
  return Math.round((d - y * 0.25) * 100) / 100;
}

/**
 * Calculates OBP (Ortaöğretim Başarı Puanı) and its placement contribution.
 * Standard coefficient is 0.12 (0.60 * diploma); broken OBP is halved to 0.06 (0.30 * diploma).
 * @param {number} diplomaScore 50-100 scale
 * @param {boolean} [isBroken=false]
 */
function calculateObp(diplomaScore, isBroken = false) {
  const clamped = Math.min(100, Math.max(50, Number(diplomaScore) || 50));
  const obp = Math.round(clamped * 5 * 100) / 100;
  const multiplier = isBroken ? 0.06 : 0.12;
  const placementBonus = Math.round(obp * multiplier * 100) / 100;
  return { diplomaScore: clamped, obp, isBroken, placementBonus };
}

/**
 * Calculates the point loss caused by broken OBP and approximate TYT/AYT net compensation needed.
 * @param {number} diplomaScore 50-100 scale
 */
function calculateBrokenObpDeficit(diplomaScore) {
  const normal = calculateObp(diplomaScore, false);
  const broken = calculateObp(diplomaScore, true);
  const pointLoss = Math.round((normal.placementBonus - broken.placementBonus) * 100) / 100;
  return {
    normalBonus: normal.placementBonus,
    brokenBonus: broken.placementBonus,
    pointLoss,
    approxTytNetNeeded: Math.round((pointLoss / 3.3) * 10) / 10,
    approxAytNetNeeded: Math.round((pointLoss / 3.0) * 10) / 10,
  };
}

/**
 * Estimates TYT and AYT/YDT raw & placement scores using standard ÖSYM reference weights.
 * @param {object} input
 */
function estimateYksScores(input = {}) {
  const tyt = input.tyt || {};
  const ayt = input.ayt || {};
  const ydtNet = Number(input.ydtNet) || 0;

  const tytTur = Number(tyt.turkce) || 0;
  const tytSos = Number(tyt.sosyal) || 0;
  const tytMat = Number(tyt.matematik) || 0;
  const tytFen = Number(tyt.fen) || 0;

  const tytRaw = Math.min(
    500,
    Math.round((100 + tytTur * 3.3 + tytSos * 3.4 + tytMat * 3.3 + tytFen * 3.4) * 100) / 100
  );

  const aytMat = Number(ayt.matematik) || 0;
  const aytFiz = Number(ayt.fizik) || 0;
  const aytKim = Number(ayt.kimya) || 0;
  const aytBiy = Number(ayt.biyoloji) || 0;
  const aytEdb = Number(ayt.edebiyat) || 0;
  const aytTar1 = Number(ayt.tarih1) || 0;
  const aytCog1 = Number(ayt.cografya1) || 0;
  const aytTar2 = Number(ayt.tarih2) || 0;
  const aytCog2 = Number(ayt.cografya2) || 0;
  const aytFel = Number(ayt.felsefe) || 0;
  const aytDin = Number(ayt.din) || 0;

  const tytContrib = (tytRaw - 100) * 0.4;
  const sayRaw = Math.min(
    500,
    Math.round((100 + tytContrib + aytMat * 3.0 + aytFiz * 2.85 + aytKim * 3.07 + aytBiy * 3.07) * 100) / 100
  );
  const eaRaw = Math.min(
    500,
    Math.round((100 + tytContrib + aytMat * 3.0 + aytEdb * 3.0 + aytTar1 * 2.8 + aytCog1 * 3.33) * 100) / 100
  );
  const sozRaw = Math.min(
    500,
    Math.round(
      (100 +
        tytContrib +
        aytEdb * 3.0 +
        aytTar1 * 2.8 +
        aytCog1 * 3.33 +
        aytTar2 * 2.91 +
        aytCog2 * 2.91 +
        aytFel * 3.0 +
        aytDin * 3.33) *
        100
    ) / 100
  );
  const dilRaw = Math.min(500, Math.round((100 + tytContrib + ydtNet * 3.0) * 100) / 100);

  const obpInfo = calculateObp(input.diplomaScore ?? 85, Boolean(input.isBrokenObp));
  const addBonus = (raw) => Math.min(560, Math.round((raw + obpInfo.placementBonus) * 100) / 100);

  return {
    obp: obpInfo,
    raw: { tyt: tytRaw, say: sayRaw, ea: eaRaw, soz: sozRaw, dil: dilRaw },
    placement: {
      tyt: addBonus(tytRaw),
      say: addBonus(sayRaw),
      ea: addBonus(eaRaw),
      soz: addBonus(sozRaw),
      dil: addBonus(dilRaw),
    },
  };
}

/**
 * Checks whether a given rank passes the official YÖK threshold for a regulated discipline.
 * @param {keyof typeof YOK_RANK_LIMITS} departmentKey
 * @param {number} rank
 */
function checkRankLimit(departmentKey, rank) {
  const rule = YOK_RANK_LIMITS[departmentKey];
  if (!rule) {
    throw new Error(`Unknown YÖK threshold key: ${departmentKey}`);
  }
  const numericRank = Number(rank);
  return {
    ...rule,
    rank: numericRank,
    isEligible: Number.isFinite(numericRank) && numericRank > 0 && numericRank <= rule.maxRank,
    gap: Math.max(0, numericRank - rule.maxRank),
  };
}

module.exports = {
  YOK_RANK_LIMITS,
  calculateNet,
  calculateObp,
  calculateBrokenObpDeficit,
  estimateYksScores,
  checkRankLimit,
};
