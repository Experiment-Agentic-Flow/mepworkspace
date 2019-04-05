import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { promise } from "protractor";

export function recalculateTotalLabor(row): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Quantity).then((quantityValue) => {
        const quantity = parseFloat(quantityValue);
        return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Labor).then((laborValue) => {
            const labor = parseFloat(laborValue);
                let totalLabor: string;
                totalLabor = (quantity * labor).toFixed(3);
                return totalLabor;

        })
    })
}

export function isCorrectTotalLaborDisplayed(row): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.TotalLabor).then((actualTotalLabor) => {
        return recalculateTotalLabor(row).then((expectedTotalLabor) => {
            if (expectedTotalLabor === actualTotalLabor) return true;
            else return false;
        })
    })
}

export function recalculateTotalPrice(row): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Quantity).then((quantityValue) => {
        const quantity = parseFloat(quantityValue);
        return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Price).then((priceValue) => {
            const price = parseFloat(priceValue);

            return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.DiscountMultiplier).then((discount) => {
                const discountMultiplier = parseFloat(discount);
                let totalPrice: string;
                totalPrice = (quantity * price * discountMultiplier).toFixed(2);
                return totalPrice;
            })
        })
    })
}

export function isCorrectTotalPriceDisplayed(row): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.TotalPrice).then((actualTotalPrice) => {
        return recalculateTotalPrice(row).then((expectedTotalPrice) => {
            if (expectedTotalPrice === actualTotalPrice) return true;
            else return false;
        })
    })
}

export function recalculateDiscountMultiplier(row): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.NetPrice).then((netPriceValue) => {
        const netPrice = parseFloat(netPriceValue);
        return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Price).then((priceValue) => {
            const price = parseFloat(priceValue);
            let recalculatedDiscountMultiplier: string;
            recalculatedDiscountMultiplier = (netPrice / price).toFixed(3);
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
            if (expectedNetPrice === actualNetPrice) return true;
            else return false;
        })
    })
}

export function calculateTotalLaborSummary(): promise.Promise<number> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        let totalLaborSummary = 0;
        const totalLaborSummaryArray = [];
        for (let i = 0; i <numberOfRows; i++) {
            totalLaborSummaryArray.push(recalculateTotalLabor(i).then((totalLaborForRow) => {
                totalLaborSummary = parseFloat(totalLaborForRow) + totalLaborSummary;
                return totalLaborSummary;
            }))
        }
        return Promise.all(totalLaborSummaryArray).then(results => {
            return results[results.length-1];
        });
    })
}

export function isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow(groupedByColumn: PricedItemsGridColumns, requiredHeaderRowText, groupLevel : number=0): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getAllColumnValuesForGroupHeaderRow(groupedByColumn,requiredHeaderRowText).then((allValues) => {
        const totalLaborColumnIndex = 3+groupLevel;
        const displayedTotalLaborSummary = parseFloat(allValues[totalLaborColumnIndex]);
        return calculateTotalLaborSummary().then((expectedTotalLaborSummary) => {
            if (expectedTotalLaborSummary === displayedTotalLaborSummary) return true;
            else return false;
        })
    })
}

export function calculateTotalPriceSummary(): promise.Promise<number> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        let totalPriceSummary = 0;
        const totalPriceSummaryArray = [];
        for (let i = 0; i <numberOfRows; i++) {
            totalPriceSummaryArray.push(recalculateTotalPrice(i).then((totalPriceForRow) => {
                totalPriceSummary = parseFloat(totalPriceForRow) + totalPriceSummary;

                return totalPriceSummary;
            }))
        }
        return Promise.all(totalPriceSummaryArray).then(results => {
            return results[results.length-1];
        });
    })
}

export function isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(groupedByColumn: PricedItemsGridColumns, requiredHeaderRowText,groupLevel : number=0): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getAllColumnValuesForGroupHeaderRow(groupedByColumn, requiredHeaderRowText).then((allValues) => {
        const totalPriceColumnIndex = 2+groupLevel;
        const displayedTotalPriceSummary = parseFloat(allValues[totalPriceColumnIndex]);
        return calculateTotalPriceSummary().then((expectedSummaryTotalPrice) => {
            if (expectedSummaryTotalPrice === displayedTotalPriceSummary) return true;
            else return false;
        })
    })
}