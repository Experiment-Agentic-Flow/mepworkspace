import { formatNumber } from "@angular/common";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { PricedItemsGridColumns, PricedItemsPage } from "../pages/priced-items.page";
import { promise } from "protractor";

export function calculateNetPriceForRows(discount: number, ...rowIndexes): string[] {
    const netPriceForSelectedRows = [];
    rowIndexes.forEach((rowIndex) => {
        if (takeoffData[rowIndex].unitPrice === 0.00 || takeoffData[rowIndex].discountMultiplier === 0) {
            netPriceForSelectedRows.push(formatNumber(0, 'en-US', '1.2-2'));
        } else {
            const modifiedNetPrice = takeoffData[rowIndex].unitPrice * discount;
            console.log(`${takeoffData[rowIndex].unitPrice} ${discount} ${formatNumber(modifiedNetPrice, 'en-US', '1.2-2')}`)
            netPriceForSelectedRows.push(formatNumber(modifiedNetPrice, 'en-US', '1.2-2'));
        }
    })
    return netPriceForSelectedRows;
}

export function calculateNetPriceForAllRows(discount: number, noOfRows: number): string[] {
    const netPricesForAllRows = [];
    for (let rowIndex = 0; rowIndex <= noOfRows - 1; rowIndex++) {
        if (takeoffData[rowIndex].unitPrice === 0.00 || takeoffData[rowIndex].discountMultiplier === 0) {
            netPricesForAllRows.push(formatNumber(0, 'en-US', '1.2-2'));
        } else {
            const modifiedNetPrice = takeoffData[rowIndex].unitPrice * discount;
            netPricesForAllRows.push(formatNumber(modifiedNetPrice, 'en-US', '1.2-2'));
        }
    }
    return netPricesForAllRows;
}

export function calculateTotalPriceForRowsDiscountChanged(discount: number, ...rowIndexes): string[] {
    const totalPriceForRows = [];
    rowIndexes.forEach((rowIndex) => {
        console.log('rowIndex = '+rowIndex)
        if (takeoffData[rowIndex].unitPrice === 0 || takeoffData[rowIndex].unitPrice === null || takeoffData[rowIndex].discountMultiplier === 0 || takeoffData[rowIndex].quantity === 0) {
            totalPriceForRows.push(formatNumber(0, 'en-US', '1.2-2'));
        } else {
            const netPrice = takeoffData[rowIndex].unitPrice * discount;
            const modifiedTotalPrice = netPrice * takeoffData[rowIndex].quantity;
            console.log(`${takeoffData[rowIndex].unitPrice} ${discount} ${takeoffData[rowIndex].quantity} ${formatNumber(modifiedTotalPrice, 'en-US', '1.2-2')}`)
            totalPriceForRows.push(formatNumber(modifiedTotalPrice, 'en-US', '1.2-2'));
        }
    })
    console.log('totalPriceForRows = '+totalPriceForRows)
    return totalPriceForRows;
}

export function calculateTotalPriceForRowsNetPriceChanged(netPrice: number, ...rowIndexes): string[] {
    const totalPriceForRows = [];
    rowIndexes.forEach((rowIndex) => {
        const modifiedTotalPrice = netPrice * takeoffData[rowIndex].quantity;
        totalPriceForRows.push(formatNumber(modifiedTotalPrice, 'en-US', '1.2-2'));
    })
    return totalPriceForRows;
}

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
        if (takeoffData[rowIndex].unitPrice === null || takeoffData[rowIndex].netPrice === null || netPrice === 0.00) {
            discountMultiplierForRows.push(formatNumber(0, 'en-US', '1.3-3'))
        } else {
            const discountMultiplier = netPrice / takeoffData[rowIndex].unitPrice;
            discountMultiplierForRows.push(formatNumber(discountMultiplier, 'en-US', '1.3-3'));
        }
    })
    return discountMultiplierForRows;
}

export function isRowModified(modifiedRowNumbersArray, rowNumber) {
    const contains = modifiedRowNumbersArray.some((modifiedRow) => {
        return JSON.stringify(modifiedRow) === rowNumber;
    });
    return contains;
}

export function calculateTotalPriceSummaryUsingData(column: PricedItemsGridColumns, columnValue, discount, ...modifiedRowNumbers): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();
    let totalPriceSummary = 0;
    const modifiedRowNumbersArray = Array.from(modifiedRowNumbers);

    return pricedItemsPage.getAllDataRowNumbersWithColumnValue(column, columnValue).then((rowNumbers) => {
        console.log('rowNumbrs = '+rowNumbers)
        rowNumbers.forEach((rowNumber) => {
            if (this.isRowModified(modifiedRowNumbersArray, rowNumber)) {
                totalPriceSummary = totalPriceSummary + parseFloat(calculateTotalPriceForRowsDiscountChanged(discount, rowNumber)[0].replace(',', ''));
            } else {
                totalPriceSummary = totalPriceSummary + parseFloat(calculateTotalPriceForRowsDiscountChanged(takeoffData[rowNumber].discountMultiplier, rowNumber)[0].replace(',', ''));
            }
        })
        return formatNumber(totalPriceSummary, 'en-US', '1.2-2');
    })

}