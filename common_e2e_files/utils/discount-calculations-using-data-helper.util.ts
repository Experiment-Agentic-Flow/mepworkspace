import { formatNumber } from "@angular/common";
import { takeoffData } from "../../common_e2e_files/test-data/takeoff-data";

export function getDiscountMultiplierForAllRows(discount: number, noOfRows: number): string[] {
    const discountMultiplierForAllRows = [];
    for (let rowIndex = 0; rowIndex <= noOfRows - 1; rowIndex++) {
        if (takeoffData[rowIndex].unitPrice === 0.00 || takeoffData[rowIndex].unitPrice === null) {
            const blankDiscountMultiplier = '';
            discountMultiplierForAllRows.push(blankDiscountMultiplier);
        } else {
            discountMultiplierForAllRows.push(formatNumber(discount, 'en-US', '1.3-3'));
        }
    }
    return discountMultiplierForAllRows;
}

export function calculateDiscountMultiplierForRows(netPrice: number, ...rowIndexes): string[] {
    const discountMultiplierForRows = [];
    rowIndexes.forEach((rowIndex) => {
        if (takeoffData[rowIndex].unitPrice === null || takeoffData[rowIndex].unitPrice === 0.00 || takeoffData[rowIndex].netPrice === null || netPrice === 0.00) {
            discountMultiplierForRows.push(formatNumber(0, 'en-US', '1.3-3'))
        } else {
            const discountMultiplier = netPrice / takeoffData[rowIndex].unitPrice;
            discountMultiplierForRows.push(formatNumber(discountMultiplier, 'en-US', '1.3-3'));
        }
    })
    return discountMultiplierForRows;
}