"use strict";

const assert = require("node:assert/strict");
const {
  YOK_RANK_LIMITS,
  calculateNet,
  calculateObp,
  calculateBrokenObpDeficit,
  estimateYksScores,
  checkRankLimit,
} = require("./index");

assert.equal(calculateNet(36, 4), 35);
assert.equal(calculateNet(30, 2), 29.5);

const obpNormal = calculateObp(90, false);
assert.equal(obpNormal.obp, 450);
assert.equal(obpNormal.placementBonus, 54);

const obpBroken = calculateObp(90, true);
assert.equal(obpBroken.placementBonus, 27);

const deficit = calculateBrokenObpDeficit(90);
assert.equal(deficit.pointLoss, 27);
assert.ok(deficit.approxTytNetNeeded > 8);

const estimate = estimateYksScores({
  tyt: { turkce: 34, sosyal: 16, matematik: 32, fen: 17 },
  ayt: { matematik: 34, fizik: 12, kimya: 11, biyoloji: 11 },
  diplomaScore: 92,
});
assert.ok(estimate.placement.say > estimate.raw.say);
assert.ok(estimate.raw.tyt > 400);

assert.equal(YOK_RANK_LIMITS.tip.maxRank, 50000);
assert.equal(checkRankLimit("tip", 42000).isEligible, true);
assert.equal(checkRankLimit("hukuk", 140000).isEligible, false);
assert.equal(checkRankLimit("hukuk", 140000).gap, 15000);

console.log("All yks-puan-hesaplama assertions passed.");
