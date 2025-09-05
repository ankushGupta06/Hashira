// Shamir Secret Sharing Reconstruction with Wrong Share Detection

function decodeValue(base, value) {
  return parseInt(value, parseInt(base, 10));
}

// Lagrange interpolation to compute f(0) = secret
function lagrangeInterpolationAtZero(points, k) {
  let secret = 0;
  for (let j = 0; j < k; j++) {
    let xj = points[j].x;
    let yj = points[j].y;
    let lj = 1;

    for (let m = 0; m < k; m++) {
      if (m !== j) {
        lj *= (0 - points[m].x) / (xj - points[m].x);
      }
    }
    secret += yj * lj;
  }
  return Math.round(secret); // round in case of floating precision
}

// Evaluate polynomial f(x) at a given xTarget
function evaluateAtX(points, k, xTarget) {
  let val = 0;
  for (let j = 0; j < k; j++) {
    let xj = points[j].x;
    let yj = points[j].y;
    let lj = 1;

    for (let m = 0; m < k; m++) {
      if (m !== j) {
        lj *= (xTarget - points[m].x) / (xj - points[m].x);
      }
    }
    val += yj * lj;
  }
  return Math.round(val);
}

function reconstructSecret(inputJson) {
  const { n, k } = inputJson.keys;

  // Step 1: Decode shares
  const shares = [];
  for (const key of Object.keys(inputJson)) {
    if (key === "keys") continue;
    const x = parseInt(key, 10);
    const base = inputJson[key].base;
    const val = inputJson[key].value;
    const y = decodeValue(base, val);
    shares.push({ x, y });
  }

  if (shares.length < k) {
    throw new Error("Not enough shares to reconstruct secret");
  }

  // Step 2: Use first k shares to compute the secret
  const subset = shares.slice(0, k);
  const secret = lagrangeInterpolationAtZero(subset, k);

  // Step 3: Validate other shares
  const wrongShares = [];
  for (let i = 0; i < shares.length; i++) {
    const sh = shares[i];
    const expected = evaluateAtX(subset, k, sh.x);
    if (expected !== sh.y) {
      wrongShares.push(sh.x);
    }
  }

  // Step 4: Print result in console
  console.log("Secret:", secret);
  console.log("Wrong Shares:", wrongShares.length ? wrongShares : "None");
}

// --------------------
// Example Test Case
// --------------------
const input = {
"keys": {
    "n": 10,
    "k": 7
  },
  "1": {
    "base": "6",
    "value": "13444211440455345511"
  },
  "2": {
    "base": "15",
    "value": "aed7015a346d635"
  },
  "3": {
    "base": "15",
    "value": "6aeeb69631c227c"
  },
  "4": {
    "base": "16",
    "value": "e1b5e05623d881f"
  },
  "5": {
    "base": "8",
    "value": "316034514573652620673"
  },
  "6": {
    "base": "3",
    "value": "2122212201122002221120200210011020220200"
  },
  "7": {
    "base": "3",
    "value": "20120221122211000100210021102001201112121"
  },
  "8": {
    "base": "6",
    "value": "20220554335330240002224253"
  },
  "9": {
    "base": "12",
    "value": "45153788322a1255483"
  },
  "10": {
    "base": "7",
    "value": "1101613130313526312514143"
  }
};

reconstructSecret(input);
