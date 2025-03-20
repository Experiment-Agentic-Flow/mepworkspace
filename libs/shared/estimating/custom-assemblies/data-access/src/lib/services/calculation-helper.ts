export const calculateUnitPrice = (unitPrice, priceQuantity) => {
    if (priceQuantity === 0 || unitPrice === 0) {
      return 0;
    }

    return +((unitPrice / priceQuantity).toFixed(3));
}

  export const calculateLaborHours = (laborHours, laborQuantity) => {
    if (laborQuantity === 0 || laborHours === 0) {
      return 0;
    }

    return  +((laborHours / laborQuantity).toFixed(3));
  }


 