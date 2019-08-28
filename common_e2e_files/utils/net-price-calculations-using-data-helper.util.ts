import { formatNumber } from "@angular/common";
import { takeoffData } from "../../common_e2e_files/test-data/takeoff-data";

export function calculateNetPriceForRows( ...rowIndexes): string[] {
    const netPriceForSelectedRows = [];
    rowIndexes.forEach((rowIndex) => {
        if (takeoffData[rowIndex].unitPrice === 0.00 || takeoffData[rowIndex].discountMultiplier === 0.000) {
            netPriceForSelectedRows.push(formatNumber(0, 'en-US', '1.2-2'));
        } else {
            const modifiedNetPrice = takeoffData[rowIndex].unitPrice * takeoffData[rowIndex].changedDiscountMultiplier;
            netPriceForSelectedRows.push(formatNumber(modifiedNetPrice, 'en-US', '1.2-2'));
        }
    })
    return netPriceForSelectedRows;
}

//calculate net price for all rows after changing discount multilier is changed for all rows to 9.000
export function calculateNetPriceForAllRows(discount: number, noOfRows: number): string[] {
    const netPricesForAllRows = [];
    for (let rowIndex = 0; rowIndex <= noOfRows - 1; rowIndex++) {
        if (takeoffData[rowIndex].unitPrice === 0.00 || takeoffData[rowIndex].discountMultiplier === 0.000) {
            netPricesForAllRows.push(formatNumber(0, 'en-US', '1.2-2'));
        } else {
            const modifiedNetPrice = takeoffData[rowIndex].unitPrice * discount;
            netPricesForAllRows.push(formatNumber(modifiedNetPrice, 'en-US', '1.2-2'));
        }
    }
    return netPricesForAllRows;
}


