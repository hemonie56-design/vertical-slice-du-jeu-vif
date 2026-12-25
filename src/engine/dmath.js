// Mathématiques identiques sur toutes les machines. Math.sin, cos, atan2, exp et hypot peuvent différer d'un
// navigateur à l'autre au dernier chiffre ; ici tout est fait d'additions, de multiplications, de divisions et de
// racines carrées, dont le résultat est fixé par la norme. C'est ce qui permet au serveur du classement de rejouer
// une partie et de retrouver exactement le même score que le téléphone.
const PI = 3.141592653589793, TAU = 2 * PI, HALF = PI / 2;

export const hypot = (x, y) => Math.sqrt(x * x + y * y);

export function sin(x) {
  x -= TAU * Math.round(x / TAU);              // ramène dans [-π, π]
  if (x > HALF) x = PI - x; else if (x < -HALF) x = -PI - x; // puis dans [-π/2, π/2]
  const x2 = x * x; let term = x, sum = x;
  for (let k = 1; k <= 10; k++) { term *= -x2 / ((2 * k) * (2 * k + 1)); sum += term; }
  return sum;
}
export const cos = (x) => sin(x + HALF);

export function exp(x) {
  let n = 0; while (x > 0.5 || x < -0.5) { x /= 2; n++; }
  let term = 1, sum = 1;
  for (let k = 1; k <= 14; k++) { term *= x / k; sum += term; }
  while (n-- > 0) sum *= sum;
  return sum;
}

function atan(x) { // x dans [0, 1]
  let n = 1; for (let i = 0; i < 3; i++) { x = x / (1 + Math.sqrt(1 + x * x)); n *= 2; } // atan(x) = 2 atan(x / (1 + √(1 + x²)))
  const x2 = x * x; let term = x, sum = x;
  for (let k = 1; k <= 10; k++) { term *= -x2; sum += term / (2 * k + 1); }
  return n * sum;
}
export function atan2(y, x) {
  if (x === 0 && y === 0) return 0;
  const ax = x < 0 ? -x : x, ay = y < 0 ? -y : y;
  let a = ax >= ay ? atan(ay / ax) : HALF - atan(ax / ay);
  if (x < 0) a = PI - a;
  return y < 0 ? -a : a;
}
