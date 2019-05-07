import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { promise, browser } from "protractor";
import { formatNumber } from "@angular/common";
import { takeoffData } from "../../../../../test-data/takeoff-data";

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
        return recalculateTotalLabor(row).then((calculatedTotalLabor) => {
            return (calculatedTotalLabor === actualTotalLabor) ? true : false;
        })
    })
}

export function recalculateTotalPriceForRow(rowIndex): promise.Promise<number> {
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

export function isCorrectTotalPriceDisplayed(...rowIndexes): promise.Promise<boolean[]> {
    const pricedItemsPage = new PricedItemsPage();
    const totalPriceResults: promise.Promise<boolean>[] = [];

    rowIndexes.forEach((rowIndex) => {
        browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalPrice));
        totalPriceResults.push(pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.TotalPrice).then((actualTotalPrice) => {
            return recalculateTotalPriceForRow(rowIndex).then((calculatedTotalPrice) => {
                return (calculatedTotalPrice === parseFloat(actualTotalPrice)) ? true : false;
            })
        }))
    })

    browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(0, PricedItemsGridColumns.TotalPrice));
    return Promise.all(totalPriceResults);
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
            if (price === null || discountMultiplier === null) {
                return (0.00).toString();
            } else {
                recalculatedNetPrice = formatNumber(price * discountMultiplier, 'en-US', '1.2-2').replace(',', '');
                console.log('recalculatedNetPrice = ' + recalculatedNetPrice);
                return recalculatedNetPrice;
            }
        })
    })
}



export function isCorrectNetPriceDisplayed(...rowIndexes): promise.Promise<boolean[]> {

    const pricedItemsPage = new PricedItemsPage();
    const netPriceResults: promise.Promise<boolean>[] = [];

    rowIndexes.forEach((rowIndex) => {
        browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.NetPrice));
        netPriceResults.push(pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.NetPrice).then((actualNetPrice) => {
            return recalculateNetPrice(rowIndex).then((expectedNetPrice) => {
                console.log('expectedNetPrice = ' + expectedNetPrice + ' actualNetPrice = ' + actualNetPrice)
                return (expectedNetPrice === actualNetPrice) ? true : false;
            })
        }))
    })
    browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(0, PricedItemsGridColumns.NetPrice));
    return Promise.all(netPriceResults);
}

export function isCorrectNetPriceDisplayedOnAllRows(noOfAllRows: number): promise.Promise<boolean[]> {

    const pricedItemsPage = new PricedItemsPage();
    const netPriceResults: promise.Promise<boolean>[] = [];

    for (let rowIndex = 0; rowIndex < noOfAllRows; rowIndex++) {
        browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.NetPrice));
        netPriceResults.push(pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.NetPrice).then((actualNetPrice) => {
            return recalculateNetPrice(rowIndex).then((expectedNetPrice) => {
                return (expectedNetPrice === actualNetPrice) ? true : false;
            })
        }))
    }
    browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(0, PricedItemsGridColumns.NetPrice));
    return Promise.all(netPriceResults);
}

export function isCorrectTotalPriceDisplayedOnAllRows(noOfAllRows: number): promise.Promise<boolean[]> {

    const pricedItemsPage = new PricedItemsPage();
    const totalPriceResults: promise.Promise<boolean>[] = [];

    for (let rowIndex = 0; rowIndex < noOfAllRows; rowIndex++) {
        browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalPrice));
        totalPriceResults.push(pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.TotalPrice).then((actualTotalPrice) => {
            return recalculateTotalPriceForRow(rowIndex).then((calculatedTotalPrice) => {
                return (formatNumber(calculatedTotalPrice, 'en-US', '1.2-2').replace(',', '') === actualTotalPrice) ? true : false;
            })
        }))
    }
    browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(0, PricedItemsGridColumns.TotalPrice));
    return Promise.all(totalPriceResults);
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

export function isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow(requiredHeaderRowText): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getCellValuesForGroupHeaderRow(requiredHeaderRowText).then((allValues) => {
        allValues = allValues.filter(value => value !== ''); //Ignore empty spaces added by checkbox
        const totalLaborColumnIndex = 2
        const displayedTotalLaborSummary = parseFloat(allValues[totalLaborColumnIndex]);
        return calculateTotalLaborSummary().then((expectedTotalLaborSummary) => {
            return (expectedTotalLaborSummary === displayedTotalLaborSummary) ? true : false;
        })
    })
}

export function calculateTotalPriceSummary(): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        const totalPriceSummaryArray = [];
        for (let rowIndex = 0; rowIndex < numberOfRows; rowIndex++) {
            browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalPrice));
            totalPriceSummaryArray.push(recalculateTotalPriceForRow(rowIndex))
        }
        return Promise.all(totalPriceSummaryArray).then(results => {
            const sum = results.reduce((previous, current) => {
                return previous + current;
            }, 0);

            const roundedResult = formatNumber(sum, 'en-US', '1.2-2').replace(',', '');
            return roundedResult;
        });
    })
}

export function isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(requiredHeaderRowText): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGroupHeaderRow(requiredHeaderRowText));

    return pricedItemsPage.getCellValuesForGroupHeaderRow(requiredHeaderRowText).then((allValues) => {
        allValues = allValues.filter(value => value !== ''); //Ignore empty spaces added by checkbox

        const totalPriceColumnIndex = 1
        const displayedTotalPriceSummary = allValues[totalPriceColumnIndex];

        return calculateTotalPriceSummary().then((calculatedSummaryTotalPrice) => {
            return (formatNumber(parseFloat(calculatedSummaryTotalPrice), 'en-US', '1.2-2') === displayedTotalPriceSummary) ? true : false;
        });
    })
}

export function isCorrectLaborTotalDisplayed(): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getLaborTotal().then((displayedLaborTotal) => {
        return calculateLaborTotal().then((expectedLaborTotal) => {
            return (displayedLaborTotal.replace(/,/g, '') === expectedLaborTotal) ? true : false;
        });
    });
}

/**
 * Iterates the total labor column by row.
 * For each row it calculates the total labour for that row using the
 * quantity and labour columns and accumulates the overall total labor 
 * value.
 */
export function calculateLaborTotal(): promise.Promise<string> {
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

/**
 * Iterates the total price column by row.
 * For each row it calculates the total price for that row using the
 * quantity, price and discount multiplier columns and accumulates the 
 * overall total price and return a value rounded to 2dp.
 */
export function calculateMaterialTotal(): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        const materialTotalArray = [];
        for (let rowIndex = 0; rowIndex < numberOfRows; rowIndex++) {
            browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalPrice));
            materialTotalArray.push(recalculateTotalPriceForRow(rowIndex));
        }

        return Promise.all(materialTotalArray).then(results => {
            const materialSum = results.reduce((previous, current) => {
                return previous + current;
            }, 0);

            return formatNumber(materialSum, 'en-US', '1.2-2').replace(/,/g, '');
        });
    });
}

export function isCorrectMaterialTotalDisplayed(): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getMaterialTotal().then((displayedMaterialTotal) => {
        return calculateMaterialTotal().then((calculatedMaterialTotal) => {
            return (displayedMaterialTotal.replace(/,/g, '').replace('$', '') === calculatedMaterialTotal) ? true : false;
        });
    });
}

