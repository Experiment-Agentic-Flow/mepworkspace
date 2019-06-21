import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { promise, browser } from "protractor";
import { formatNumber } from "@angular/common";

export function calculateTotalLaborForRow(row): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Quantity).then((quantityValue) => {
        return pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Labor).then((laborValue) => {
            let totalLabor: string;
            totalLabor = formatNumber((parseFloat(quantityValue) * parseFloat(laborValue)),'en-US','1.3-3');

            return totalLabor;
        })
    })
}

export function calculateTotalPriceForRow(rowIndex): promise.Promise<number> {
    const pricedItemsPage = new PricedItemsPage();

    browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.Quantity));
    return pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.Quantity).then((quantityValue) => {

        browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.NetPrice));
        return pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.NetPrice).then((netPriceValue) => {
            const totalPrice = (parseFloat(quantityValue) * parseFloat(netPriceValue.replace(',', '')));
            return totalPrice;
        });
    });
}

/**
 * Iterates the total labor column by row.
 * For each row it calculates the total labour for that row using the
 * quantity and labour columns and accumulates the overall total labor 
 * value.
 */
export function calculateLaborTotalOnFooter(): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        let laborTotalOnFooter = 0;
        const laborTotalArray = [];

        for (let rowIndex = 0; rowIndex < numberOfRows; rowIndex++) {
            browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalLabor));
            laborTotalArray.push(calculateTotalLaborForRow(rowIndex).then((totalLaborForRow) => {
                laborTotalOnFooter = laborTotalOnFooter + parseFloat(totalLaborForRow.replace(/,/g, ''));
                return formatNumber(laborTotalOnFooter, 'en-US', '1.3-3');
            }));
        }

        return Promise.all(laborTotalArray).then(results => {
            return results[results.length - 1];
        });
    })
}

/**
 * Iterates the total price column by row.
 * For each row it calculates the total price for that row using the
 * quantity, price and discount multiplier columns and accumulates the 
 * overall total price and return a value rounded to 2dp.
 */
export function calculateProjectTotal(): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        const projectTotalArray = [];
        for (let rowIndex = 0; rowIndex < numberOfRows; rowIndex++) {
            browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalPrice));
            projectTotalArray.push(calculateTotalPriceForRow(rowIndex));
        }

        return Promise.all(projectTotalArray).then(results => {
            const projectSum = results.reduce((previous, current) => {
                return previous + current;
            }, 0);
            return formatNumber(projectSum, 'en-US', '1.2-2');
        });
    });
}


