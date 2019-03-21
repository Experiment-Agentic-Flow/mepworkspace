import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { promise } from "protractor";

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

export function calculateTotalPriceSummary(): promise.Promise<number> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        let totalPrice = 0;
        const totalPriceArray = [];
        for (let i = 0; i <numberOfRows; i++) {
            totalPriceArray.push(recalculateTotalPrice(i).then((totalPriceForRow) => {
                totalPrice = parseFloat(totalPriceForRow) + totalPrice;

                return totalPrice;
            }))
        }
        return Promise.all(totalPriceArray).then(results => {
            return results[results.length-1];
        });
    })
}

export function isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(groupHeaderRowIndex,groupLevel : number=0): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getAllColumnValuesForGroupHeaderRow(groupHeaderRowIndex).then((allValues) => {
        const totalPriceColumnIndex = 2+groupLevel;
        const displayedTotalPriceSummary = parseFloat(allValues[totalPriceColumnIndex]);
        return calculateTotalPriceSummary().then((expectedSummaryTotalPrice) => {
            if (expectedSummaryTotalPrice === displayedTotalPriceSummary) return true;
            else return false;
        })
    })
}