export const calculateUnitPrice = (quantity, unitPrice, priceQuantity) => {
    if (quantity === 0 || priceQuantity === 0 || unitPrice === 0) {
      return 0;
    }

    return Number(unitPrice / priceQuantity).toFixed(3);
}

  export const calculateLaborHours = (quantity, laborHours, laborQuantity) => {
    if (quantity === 0 || laborQuantity === 0 || laborHours === 0) {
      return 0;
    }

    return  Number(laborHours / laborQuantity).toFixed(3);
  }


 