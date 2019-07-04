import { browser, by, promise, WebElement } from 'protractor';
import { PricedItemsPage, PricedItemsGridColumns } from './priced-items.page';
import { browserWaitUntilInvisibilityOf } from '../../../common/utils/browser-wait-helper.util';

export class WarningsPage {
    warningBox = browser.element(by.css('[data-test="missing-information-warning"]'));
    hideDetailsLink = browser.element(by.css('[data-test="hide-details"]'))
    showDetailsLink = browser.element(by.css('[data-test="show-details"]'))
    netPriceWarning = this.warningBox.element(by.css('span[data-test^="net-price-"]'));
    netPriceWarningPluralWarning = this.warningBox.element(by.css('span[data-test="net-price-plural-warning"]'));
    netPriceSingularWarning = this.warningBox.element(by.css('span[data-test="net-price-singular-warning"]'));
    laborWarning = this.warningBox.element(by.css('span[data-test^="labor-"]'));
    laborPluralWarning = this.warningBox.element(by.css('span[data-test="labor-plural-warning"]'));
    laborSingularWarning = this.warningBox.element(by.css('span[data-test="labor-singular-warning"]'));
    showItemsLink = this.warningBox.element(by.css('a[data-test^="show-"]'));
    showAllItemsLink = this.warningBox.element(by.css('a[data-test="show-all-items-link"]'));
    showTheseItemsLink = this.warningBox.element(by.css('a[data-test="show-items-link"]'))
    
    isNetPriceWarningDisplayed(): promise.Promise<boolean> {
        browser.executeScript('window.scrollTo(0,0);');
        return this.netPriceWarning.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isLaborWarningDisplayed(): promise.Promise<boolean> {
        await browser.executeScript('window.scrollTo(0,0);');
        return await this.laborWarning.isDisplayed().then(()=>{
            return true;
        }, () => {
            return false;
        })
    }

    async isGridCellHighlighted(row, column: PricedItemsGridColumns): promise.Promise<boolean> {
        const pricedItemsPage = new PricedItemsPage();
        if (column === PricedItemsGridColumns.NetPrice) {
            browser.executeScript('arguments[0].scrollIntoView()', await pricedItemsPage.getGridCell(row, PricedItemsGridColumns.NetPrice));
            const gridCell = await pricedItemsPage.getGridCell(row, PricedItemsGridColumns.NetPrice);
            const className = await gridCell.getAttribute('class');
            return className.includes('warning-cell-value') ? true : false;
        }
        else {
            browser.executeScript('arguments[0].scrollIntoView()', await pricedItemsPage.getGridCell(row, PricedItemsGridColumns.Labor));
            const gridCell = await pricedItemsPage.getGridCell(row, PricedItemsGridColumns.Labor);
            const className = await gridCell.getAttribute('class');
            return className.includes('warning-cell-value') ? true : false;
        }
    }

    async getRowNumbersWithMissingNetPrice(): promise.Promise<number[]> {
        const pricedItemsPage = new PricedItemsPage();
        const rowsWithMissingNetPrice = [];

        const noOfRows = await pricedItemsPage.getNumberOfAllDataRows();
        for (let rowIndex = 0; rowIndex <= noOfRows - 1; rowIndex++) {
            const netPrice = await pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.NetPrice);
            if (parseFloat(netPrice) === 0.00 || netPrice === null || netPrice === '') {
                const rowNumber = await pricedItemsPage.getAllColumnsForRow(rowIndex).last().element(by.tagName('div')).getAttribute('data-test-row');
                rowsWithMissingNetPrice.push(rowNumber);
            }
        }
        return rowsWithMissingNetPrice;
    }

    async getRowsWithMissingNetPrice(): promise.Promise<number[]> {
        const pricedItemsPage = new PricedItemsPage();
        const rowsWithMissingNetPrice = [];

        const noOfRows = await pricedItemsPage.getNumberOfAllDataRows();
        for (let rowIndex = 0; rowIndex <= noOfRows - 1; rowIndex++) {
            const netPrice = await pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.NetPrice);
            if (parseFloat(netPrice) === 0.00 || netPrice === null || netPrice === '') {
                const rowNumber = await pricedItemsPage.getAllColumnsForRow(rowIndex).last().element(by.tagName('div')).getAttribute('data-test-row');
                rowsWithMissingNetPrice.push(rowNumber);
            }
        }
        return rowsWithMissingNetPrice;
    }

    async getRowNumbersWithMissingLabor(): promise.Promise<number[]> {
        const pricedItemsPage = new PricedItemsPage();
        const rowsWithMissingLabor = [];

        const noOfRows = await pricedItemsPage.getNumberOfAllDataRows();

        for (let rowIndex = 0; rowIndex <= noOfRows -1 ; rowIndex++) {
            const labor = await pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.Labor);
            if (parseFloat(labor) === 0.000 || labor === null || labor === '') {
                const rowNumber = await pricedItemsPage.getAllColumnsForRow(rowIndex).last().element(by.tagName('div')).getAttribute('data-test-row');
                rowsWithMissingLabor.push(rowNumber);
            }
        }
        return rowsWithMissingLabor;
    }

    async getNumberOfRowsWithMissingNetPrice(): promise.Promise<number> {
        const pricedItemsPage = new PricedItemsPage();
        let noOfRowsWithMissingNetPrice = 0;

        const noOfRows = await pricedItemsPage.getNumberOfAllDataRows();
        for (let rowIndex = 0; rowIndex <= noOfRows - 1; rowIndex++) {
            const netPrice = await pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.NetPrice);
            if (netPrice === '0.00' || netPrice === null || netPrice === '') {
                noOfRowsWithMissingNetPrice = noOfRowsWithMissingNetPrice + 1;
            }
        }
        return noOfRowsWithMissingNetPrice;
    }

    async getNumberOfRowsWithMissingLabor(): promise.Promise<number> {
        const pricedItemsPage = new PricedItemsPage();
        let noOfRowsWithMissingLabor = 0;

        const noOfRows = await pricedItemsPage.getNumberOfAllDataRows();
        for (let rowIndex = 0; rowIndex <= noOfRows - 1; rowIndex++) {
            browser.executeScript('arguments[0].scrollIntoView()', await pricedItemsPage.getGridCell(rowIndex, PricedItemsGridColumns.Labor));
            const labor = await pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.Labor);
            if (labor === '0.000' || labor === null || labor === '') {
                noOfRowsWithMissingLabor = noOfRowsWithMissingLabor + 1;
            }
        }
        return noOfRowsWithMissingLabor;
    }

    async getTotalNumberOfRowsWithMissingInformation(): promise.Promise<number> {
        const pricedItemsPage = new PricedItemsPage();
        let noOfRowsWithMissingInformation = 0;

        const noOfRows = await pricedItemsPage.getNumberOfAllDataRows();
        for (let rowIndex = 0; rowIndex <= noOfRows - 1; rowIndex++) {
            const netPrice = await pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.NetPrice);
            const labor = await pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns.Labor);
            if ((netPrice === '0.00' || netPrice === null || netPrice === '') && (parseFloat(labor) === 0.000 || labor === null || labor === '')) {
                noOfRowsWithMissingInformation = noOfRowsWithMissingInformation + 1;
            } else {
                noOfRowsWithMissingInformation = noOfRowsWithMissingInformation + 1;
            }
        }
        return noOfRowsWithMissingInformation;
    }
    //created this function just to make script more readable
    clickShowAllItemsLink() {
        return this.showAllItemsLink.click();
    }
    //created this function just to make script more readable
    clickShowItemsWithMissingInformationLink() {
        return this.showTheseItemsLink.click();
    }

    async enterNetPriceForAllRowsWithMissingNetPrice() {
        let missingPriceCell: WebElement;
        while(missingPriceCell = await this.findFirstMissingPrice()) {
            await missingPriceCell.click();
            const element = await browser.findElement(by.css('td .dx-texteditor-input'));
            await element.sendKeys('9\n');
        }
    }

    async findFirstMissingPrice() {
        const missing = await browser.findElements(by.css('.warning-cell-value[data-test-field="netPrice"]'));
        return missing.length > 0 ? missing[0] : null;
    }

    async findFirstMissingLabor() {
        const missing = await browser.findElements(by.css('.warning-cell-value[data-test-field="laborHours"]'));
        return missing.length > 0 ? missing[0] : null;
    }

    async enterLaborForAllRowsWithMissingLabor() {
        let missingLaborCell: WebElement;
        while(missingLaborCell = await this.findFirstMissingLabor()) {
            await missingLaborCell.click();
            const element = await browser.findElement(by.css('td .dx-texteditor-input'));
            await element.sendKeys('2.500\n');
        }
    }
}