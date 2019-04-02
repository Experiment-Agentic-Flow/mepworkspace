import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { promise, browser } from "protractor";

export function recalculateTotalLabor(row): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Quantity).then((quantityValue) => {
        return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Labor).then((laborValue) => {
            let totalLabor: string;
            totalLabor = (parseFloat(quantityValue) * parseFloat(laborValue)).toFixed(3);
            return totalLabor;
        })
    })
}

export function isCorrectTotalLaborDisplayed(row): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.TotalLabor).then((actualTotalLabor) => {
        return recalculateTotalLabor(row).then((expectedTotalLabor) => {
            return (expectedTotalLabor === actualTotalLabor) ? true : false;
        })
    })
}

export function recalculateTotalPrice(row): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Quantity).then((quantityValue) => {
        return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Price).then((priceValue) => {

            return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.DiscountMultiplier).then((discount) => {
                let totalPrice: string;
                totalPrice = (parseFloat(quantityValue) * parseFloat(priceValue.replace(',','')) * parseFloat(discount.replace(',',''))).toFixed(2);
                return totalPrice;
            })
        })
    })
}

export function isCorrectTotalPriceDisplayed(row): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.TotalPrice).then((actualTotalPrice) => {
        return recalculateTotalPrice(row).then((expectedTotalPrice) => {
            return (expectedTotalPrice === actualTotalPrice.replace(',','')) ? true : false;
        })
    })
}

export function recalculateDiscountMultiplier(row): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.NetPrice).then((netPriceValue) => {
        return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Price).then((priceValue) => {
            let recalculatedDiscountMultiplier: string;
            recalculatedDiscountMultiplier = (parseFloat(netPriceValue) / parseFloat(priceValue)).toFixed(3);
            return recalculatedDiscountMultiplier
        })
    })
}

export function isCorrectDiscountMultiplierDisplayed(row): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.DiscountMultiplier).then((actualDiscountMultiplier) => {

        return recalculateDiscountMultiplier(row).then((expectedDiscountMultiplier) => {
            if (expectedDiscountMultiplier === actualDiscountMultiplier) return true;
            else return false;
        })
    })
}

export function recalculateNetPrice(row): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Price).then((priceValue) => {
        const price = parseFloat(priceValue);
        return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplierValue) => {
            const discountMultiplier = parseFloat(discountMultiplierValue);
            let recalculatedNetPrice: string;
            recalculatedNetPrice = (price * discountMultiplier).toFixed(2);
            return recalculatedNetPrice;
        })
    })
}

export function isCorrectNetPriceDisplayed(row): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.NetPrice).then((actualNetPrice) => {
        return recalculateNetPrice(row).then((expectedNetPrice) => {
            return (expectedNetPrice === actualNetPrice) ? true : false;
        })
    })
}

export function calculateTotalLaborSummary(): promise.Promise<number> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        let totalLaborSummary = 0;
        const totalLaborSummaryArray = [];
        for (let i = 0; i < numberOfRows; i++) {
            totalLaborSummaryArray.push(recalculateTotalLabor(i).then((totalLaborForRow) => {
                totalLaborSummary = parseFloat(totalLaborForRow) + totalLaborSummary;
                return totalLaborSummary;
            }))
        }
        return Promise.all(totalLaborSummaryArray).then(results => {
            return results[results.length - 1];
        });
    })
}

export function isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow(groupedByColumn: PricedItemsGridColumns, requiredHeaderRowText, groupLevel: number = 0): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getAllColumnValuesForGroupHeaderRow(groupedByColumn, requiredHeaderRowText).then((allValues) => {
        const totalLaborColumnIndex = 3 + groupLevel;
        const displayedTotalLaborSummary = parseFloat(allValues[totalLaborColumnIndex]);
        return calculateTotalLaborSummary().then((expectedTotalLaborSummary) => {
            return (expectedTotalLaborSummary === displayedTotalLaborSummary) ? true : false;
        })
    })
}

export function calculateTotalPriceSummary(): promise.Promise<number> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        let totalPriceSummary = 0;
        const totalPriceSummaryArray = [];
        for (let i = 0; i < numberOfRows; i++) {
            totalPriceSummaryArray.push(recalculateTotalPrice(i).then((totalPriceForRow) => {
                totalPriceSummary = parseFloat(totalPriceForRow) + totalPriceSummary;
                return totalPriceSummary;
            }))
        }
        return Promise.all(totalPriceSummaryArray).then(results => {
            return results[results.length - 1];
        });
    })
}

export function isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(groupedByColumn: PricedItemsGridColumns, requiredHeaderRowText, groupLevel: number = 0): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getAllColumnValuesForGroupHeaderRow(groupedByColumn, requiredHeaderRowText).then((allValues) => {
        const totalPriceColumnIndex = 2 + groupLevel;
        const displayedTotalPriceSummary = parseFloat(allValues[totalPriceColumnIndex]);
        return calculateTotalPriceSummary().then((expectedSummaryTotalPrice) => {
            return (expectedSummaryTotalPrice === displayedTotalPriceSummary) ? true : false;
        })
    })
}

export function calculateLaborTotal(): promise.Promise<number> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        let laborTotal = 0;
        const laborTotalArray = [];

        for (let rowIndex = 0; rowIndex < numberOfRows; rowIndex++) {
            browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalLabor));
            laborTotalArray.push(recalculateTotalLabor(rowIndex).then((totalLaborForRow) => {
                laborTotal = laborTotal + parseFloat(totalLaborForRow);
                return laborTotal.toFixed(3);
            }));
        }

        return Promise.all(laborTotalArray).then(results => {
            return results[results.length - 1];
        });
    })
}

export function isCorrectLaborTotalDisplayed(): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getLaborTotal().then((displayedLaborTotal)=>{
        return calculateLaborTotal().then((expectedLaborTotal)=>{
            return (parseFloat(displayedLaborTotal) === expectedLaborTotal) ? true : false;
        });
    });
}

export function calculateMaterialTotal(): promise.Promise<number> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        let materialTotal = 0;
        const materialTotalArray = [];

        for (let rowIndex = 0; rowIndex < numberOfRows; rowIndex++) {
            browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalPrice));
            materialTotalArray.push(recalculateTotalPrice(rowIndex).then((totalPriceForRow) => {
                materialTotal = materialTotal + parseFloat(totalPriceForRow);
                return materialTotal.toFixed(2);
            }));
        }

        return Promise.all(materialTotalArray).then(results => {
            return results[results.length - 1];
        });
    })
}

export function isCorrectMaterialTotalDisplayed(): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getMaterialTotal().then((displayedMaterialTotal)=>{
        return calculateMaterialTotal().then((expectedMaterialTotal)=>{
            return (parseFloat(displayedMaterialTotal.substring(1)) === expectedMaterialTotal) ? true : false;
        });
    });
}

