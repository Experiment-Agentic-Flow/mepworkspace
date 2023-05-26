export const calculateTotalPrice = (price: number, quantity: number, priceQuantity: number): number => {
  const validCalculationTerms = price && quantity && priceQuantity;

  //possibly will be calculated server side on a later iteration
  return validCalculationTerms ? roundToDecimals((price * quantity) / priceQuantity, 2) : 0;
};

export const calculateTotalLabor = (labor: number, quantity: number, laborUnit: number): number => {
  const validCalculationTerms = labor && laborUnit && quantity;

  //possibly will be calculated server side on a later iteration
  return validCalculationTerms ? roundToDecimals((labor * quantity) / laborUnit, 3) : 0;
};

const roundToDecimals = (value: number, decimals: number): number => {
  const p = Math.pow(10, decimals);
  return Math.round(value * p) / p;
};
