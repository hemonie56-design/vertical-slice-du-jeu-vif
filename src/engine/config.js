// Toutes les valeurs d'équilibrage. Unités : pixels logiques, secondes.
export const CFG = {
  W: 960, H: 540, DT: 1 / 120,
  // r = taille visible (sert au frôlement) ; hurtR = ce qui peut réellement être touché, plus petit que le dessin.
  player: { r: 9, hurtR: 5, speed: 560, accel: 16, arrive: 12, dashDist: 210, dashTime: 0.11, dashCd: 0.7, killR: 24, grace: 0.15 },
  graze: { r: 34, clutch: 7, cd: 0.7, heat: 0.5, clutchHeat: 1, pts: 5, clutchPts: 25 },
  heat: { max: 7, delay: 1.6, decay: 0.7, perKill: 0 }, // un kill maintient la chauffe, seul le frôlement la monte
  chainWindow: 0.7, chainMax: 5,
  spawn: { first: 1.5, every: 1.8, minEvery: 0.35, ramp: 0.02, cap: 40, minDist: 220, telegraph: 0.6,
    waveEvery: 10, waveBase: 3, waveMax: 8, waveRadius: 230, waveMinDist: 150, waveTelegraph: 0.9 },
  chaser: { r: 10, pts: 10, speed: 125, speedRamp: 1.2, speedMax: 260, turn: 4 },
  charger: { r: 12, pts: 30, from: 8, weight: 0.22, aim: 0.8, lock: 0.3, rush: 820, rest: 0.6 },
  shooter: { r: 12, pts: 20, from: 18, weight: 0.2, speed: 60, keep: 260, every: 2.4, warn: 0.5, spread: 0.22, bullet: 250 },
  bullet: { r: 5 },
  // Boss : remplace une vague. Il se tue en plusieurs dashs, est intouchable 2 s après chaque coup et finit par fuir.
  boss: { r: 36, pts: 200, speed: 70, hpMax: 8, telegraph: 1.5, inv: 2, life: 25, again: 60, pause: 1.2, spawnEvery: 2.2, passGrace: 0.4,
    aim: 1, lock: 0.4, rush: 700, stun: 1.2, ringAim: 0.8, ringN: 12, ringV: 180, quakeAim: 1, quakeR: 130, quakeT: 0.15 },
  speedCap: 1.3, dashCdMin: 0.4, echo: { delay: 0.5 }, shockCd: 1,
};
