import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { promise, browser } from "protractor";
import { formatNumber } from "@angular/common";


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

export function recalculateTotalPrice(rowIndex): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.Quantity));
    return pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.Quantity).then((quantityValue) => {

        browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.Price));
        return pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.Price).then((priceValue) => {

            browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.DiscountMultiplier));
            return pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.DiscountMultiplier).then((discount) => {
                let totalPrice: number
                const quantityNum = parseFloat(quantityValue);
                const priceNum = parseFloat(priceValue.replace(/,/g, ''));
                const discountNum = parseFloat(discount.replace(/,/g, ''));
                totalPrice = (quantityNum * priceNum) * discountNum;

                //console.log(`qty = ${quantityNum} price = ${priceNum} discount = ${discountNum} total = ${totalPrice}`)

                const result = formatNumber(totalPrice, 'en-US', '1.2-2');
                //console.log('RESULT = '+result.replace(/,/g, ''))
                return result.replace(/,/g, '');
            })
        })
    })
}

export function isCorrectTotalPriceDisplayed(...rowIndexes): promise.Promise<boolean[]> {
    const pricedItemsPage = new PricedItemsPage();
    const totalPriceResults: promise.Promise<boolean>[] = [];

    rowIndexes.forEach((rowIndex) => {
        browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalPrice));
        totalPriceResults.push(pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.TotalPrice).then((actualTotalPrice) => {
            return recalculateTotalPrice(rowIndex).then((expectedTotalPrice) => {
                return (expectedTotalPrice === actualTotalPrice) ? true : false;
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
            recalculatedNetPrice = (price * discountMultiplier).toFixed(2);
            return recalculatedNetPrice;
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
            return recalculateTotalPrice(rowIndex).then((expectedTotalPrice) => {
                return (expectedTotalPrice === actualTotalPrice) ? true : false;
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
        let totalPriceSummary = 0;
        const totalPriceSummaryArray = [];
        for (let rowIndex = 0; rowIndex < numberOfRows; rowIndex++) {
            browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalPrice));
            totalPriceSummaryArray.push(recalculateTotalPrice(rowIndex).then((totalPriceForRow) => {
                totalPriceSummary = parseFloat(totalPriceForRow) + totalPriceSummary;

                return totalPriceSummary.toFixed(2);
            }))
        }
        return Promise.all(totalPriceSummaryArray).then(results => {
            return results[results.length - 1];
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

        return calculateTotalPriceSummary().then((expectedSummaryTotalPrice) => {
            return (expectedSummaryTotalPrice === displayedTotalPriceSummary.replace(/,/g, '')) ? true : false;
        })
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
 * overall total price value.
 */
export function calculateMaterialTotal(): promise.Promise<string> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getNumberOfAllDataRows().then((numberOfRows) => {
        const materialTotalArray = [];

        for (let rowIndex = 0; rowIndex < numberOfRows; rowIndex++) {
            browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.TotalPrice));
            materialTotalArray.push(recalculateTotalPrice(rowIndex).then((totalPriceForRow) => {
                //console.log("result converted to num = " + parseFloat(totalPriceForRow));
                return parseFloat(totalPriceForRow);
            }));
        }

        return Promise.all(materialTotalArray).then((results: number[]) => {
            const totalPrice = results.reduce((previous, current) => {
                //console.log("Adding " + current + " to " + previous);
                return previous + current;
            }, 0);

            return formatNumber(parseFloat(totalPrice.toString()), 'en-US', '1.2-2').replace(/,/g, '');
        });
    })
}

export function isCorrectMaterialTotalDisplayed(): promise.Promise<boolean> {
    const pricedItemsPage = new PricedItemsPage();

    return pricedItemsPage.getMaterialTotal().then((displayedMaterialTotal) => {

        return calculateMaterialTotal().then((expectedMaterialTotal) => {
            console.log('displayed total = '+displayedMaterialTotal+ 'expected total = '+expectedMaterialTotal)
            return (displayedMaterialTotal.replace('$', '').replace(/,/g, '') === expectedMaterialTotal) ? true : false;
        });
    });
}

