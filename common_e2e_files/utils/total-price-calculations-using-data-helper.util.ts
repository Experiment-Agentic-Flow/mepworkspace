import { formatNumber } from "@angular/common";
import { takeoffData } from "../../common_e2e_files/test-data/takeoff-data";

export function calculateTotalPriceForRows(...rowIndexes): string[] {
    const totalPriceForRows = [];
    rowIndexes.forEach((rowIndex) => {
        if (takeoffData[rowIndex].unitPrice === 0 || takeoffData[rowIndex].unitPrice === null || takeoffData[rowIndex].discountMultiplier === 0 || takeoffData[rowIndex].discountMultiplier === null || takeoffData[rowIndex].quantity === 0) {
            totalPriceForRows.push(formatNumber(0, 'en-US', '1.2-2'));
        } else {
            const netPrice = takeoffData[rowIndex].unitPrice * takeoffData[rowIndex].discountMultiplier;
            const modifiedTotalPrice = netPrice * takeoffData[rowIndex].quantity;
            totalPriceForRows.push(formatNumber(modifiedTotalPrice, 'en-US', '1.2-2'));
        }
    })
    return totalPriceForRows;
}

export function calculateTotalPriceForRowsDiscountChanged(...rowIndexes): string[] {
    const totalPriceForRows = [];
    rowIndexes.forEach((rowIndex) => {
        if (takeoffData[rowIndex].unitPrice === 0 || takeoffData[rowIndex].unitPrice === null || takeoffData[rowIndex].discountMultiplier === 0 || takeoffData[rowIndex].discountMultiplier === null || takeoffData[rowIndex].quantity === 0) {
            totalPriceForRows.push(formatNumber(0, 'en-US', '1.2-2'));
        } else {
            const netPrice = takeoffData[rowIndex].unitPrice * takeoffData[rowIndex].changedDiscountMultiplier;
            const modifiedTotalPrice = netPrice * takeoffData[rowIndex].quantity;
            totalPriceForRows.push(formatNumber(modifiedTotalPrice, 'en-US', '1.2-2'));
        }
    })
    return totalPriceForRows;
}

export function calculateTotalPriceForRowsNetPriceChanged(...rowIndexes): string[] {
    const totalPriceForRows = [];
    rowIndexes.forEach((rowIndex) => {
        if (takeoffData[rowIndex].quantity === 0 || takeoffData[rowIndex].netPrice === 0.00) {
            totalPriceForRows.push(formatNumber(0, 'en-US', '1.2-2'));
        } else {
            const modifiedTotalPrice = takeoffData[rowIndex].changedNetPrice * takeoffData[rowIndex].quantity;
            totalPriceForRows.push(formatNumber(modifiedTotalPrice, 'en-US', '1.2-2'));
        }
    })
    return totalPriceForRows;
}

//calculate total price for all rows after discount multiplier is changed for all rows to 9.000
export function calculateTotalPriceForAllRows(discount: number, noOfRows): string[] {
    const totalPriceForAllRows = [];
    for (let rowIndex = 0; rowIndex <= noOfRows - 1; rowIndex++) {
        if (takeoffData[rowIndex].unitPrice === 0 || takeoffData[rowIndex].discountMultiplier === 0 || takeoffData[rowIndex].quantity === 0) {
            totalPriceForAllRows.push(formatNumber(0, 'en-US', '1.2-2'));
        } else {
            const netPrice = takeoffData[rowIndex].unitPrice * discount;
            const modifiedTotalPrice = netPrice * takeoffData[rowIndex].quantity;
            totalPriceForAllRows.push(formatNumber(modifiedTotalPrice, 'en-US', '1.2-2'));
        }
    }
    return totalPriceForAllRows;
}




