// Which products to suggest on each product page, keyed by catalog ID (the SKU minus 1000).
// From the November 2026 master funnel plan: alongside is the suggested bump, next is the next offer, later is the later cross-sell.
// Products 37 to 46 aren't in that plan, so their pages suggest others from the same family.
export const offerMap = {
  6: { alongside: 7, next: 8, later: 12 },
  7: { alongside: 9, next: 8, later: 15 },
  8: { alongside: 9, next: 17, later: 28 },
  9: { alongside: 11, next: 8, later: 15 },
  10: { alongside: 9, next: 8, later: 15 },
  11: { alongside: 7, next: 8, later: 17 },
  12: { alongside: 11, next: 17, later: 15 },
  13: { alongside: 11, next: 17, later: 8 },
  14: { alongside: 16, next: 17, later: 25 },
  15: { alongside: 16, next: 8, later: 28 },
  16: { alongside: 9, next: 15, later: 8 },
  17: { alongside: 16, next: 28, later: 25 },
  18: { alongside: 9, next: 19, later: 8 },
  19: { alongside: 7, next: 22, later: 15 },
  20: { alongside: 18, next: 22, later: 28 },
  21: { next: 18, later: 19 },
  22: { alongside: 16, next: 28, later: 15 },
  23: { next: 24, later: 26 },
  24: { alongside: 7, next: 26, later: 25 },
  25: { alongside: 27, next: 26, later: 17 },
  26: { alongside: 9, next: 31, later: 8 },
  27: { alongside: 16, next: 25, later: 24 },
  28: { alongside: 7, next: 32, later: 33 },
  29: { alongside: 9, next: 28, later: 8 },
  30: { alongside: 16, next: 32, later: 33 },
  31: { alongside: 26, next: 32, later: 35 },
  32: { next: 33, later: 34 },
  33: { alongside: 36, next: 34, later: 30 },
  34: { alongside: 16, next: 35, later: 36 },
  35: { alongside: 16, next: 36, later: 31 },
  36: { next: 33, later: 35 }
}

// The product each free tool leads to. The build falls back to the Starter Kit while the first choice isn't for sale.
export const freeToolOffers = { 2: 28, 3: 8, 4: 12, 5: 6 }
