import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { browser } from "protractor";
import { formatNumber } from "@angular/common";

export async function calculateTotalLaborForRow(row): Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    const quantityValue = await pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Quantity);
    const laborValue = await pricedItemsPage.getRequiredCellValue(row, PricedItemsGridColumns.Labor);

    let totalLabor: string;
    totalLabor = formatNumber((parseFloat(quantityValue) * parseFloat(laborValue)), 'en-US', '1.3-3');

    return totalLabor;
}

//changed the totalPrice calcaulation formaula to use full value and not rounded value of netPrice - HON-4334
export async function calculateTotalPriceForRow(rowIndex): Promise<number> {
    let totalPrice = 0;
    const pricedItemsPage = new PricedItemsPage();

    await browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.Quantity));
    const quantityValue = await pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.Quantity);

    await browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.DiscountMultiplier));
    const discountMultiplierValue = await pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.DiscountMultiplier);

    await browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.Price));
    const priceValue = await pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.Price);

    if(discountMultiplierValue === ''){
        totalPrice = 0;
    }else {
        totalPrice = (parseFloat(quantityValue) * parseFloat(priceValue.replace(',', '')) * parseFloat(discountMultiplierValue));
    }

    return totalPrice;
}

/**
 * Iterates the total labor column by row.
 * For each row it calculates the total labour for that row using the
 * quantity and labour columns and accumulates the overall total labor 
 * value.
 */
export async function calculateLaborTotalOnFooter(): Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    const numberOfRows = await pricedItemsPage.getNumberOfAllDataRows();
    let laborTotalOnFooter = 0;
    const laborTotalArray = [];

    for (let rowIndex = 0; rowIndex < numberOfRows; rowIndex++) {
        await browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalLabor));
        const totalLaborForRow = await calculateTotalLaborForRow(rowIndex);
        laborTotalOnFooter = laborTotalOnFooter + parseFloat(totalLaborForRow.replace(/,/g, ''));
        laborTotalArray.push(formatNumber(laborTotalOnFooter, 'en-US', '1.3-3'));
    }
    return laborTotalArray[laborTotalArray.length - 1];
}

/**
 * Iterates the total price column by row.
 * For each row it calculates the total price for that row using the
 * quantity, price and discount multiplier columns and accumulates the 
 * overall total price and return a value rounded to 2dp.
 */
export async function calculateProjectTotal() {
    const pricedItemsPage = new PricedItemsPage();

    const numberOfRows = await pricedItemsPage.getNumberOfAllDataRows();
    const projectTotalArray = [];
    for (let rowIndex = 0; rowIndex < numberOfRows; rowIndex++) {
        await browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalPrice));
        const totalPriceForRow = await calculateTotalPriceForRow(rowIndex);
        projectTotalArray.push(totalPriceForRow);
    }

    const projectSum = projectTotalArray.reduce((previous, current) => {
        return previous + current;
    }, 0);
    return formatNumber(projectSum, 'en-US', '1.2-2');
}


