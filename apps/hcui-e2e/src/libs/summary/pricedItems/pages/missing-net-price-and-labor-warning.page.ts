import { browser, by, promise } from 'protractor';
import { PricedItemsPage, PricedItemsGridColumns } from './priced-items.page';
import { browserWaitUntilInvisibilityOf } from '../../../common/utils/browser-wait-helper.util';

export class WarningsPage {
    warningBox = browser.element(by.css('div[data-test="missing-information-warning"]'));
    netPriceWarning = this.warningBox.element(by.css('span[data-test="net-price-warning"]'));
    laborWarning = this.warningBox.element(by.css('span[data-test="labor-warning"]'));
    showItemsLink = this.warningBox.element(by.css('a[data-test="show-items-link"]'));

    isWarningBoxDisplayed(): promise.Promise<boolean> {
        return this.warningBox.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    isNetPriceWarningDisplayed(): promise.Promise<boolean> {
        browser.executeScript('window.scrollTo(0,0);');
        return this.netPriceWarning.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    isLaborWarningDisplayed(): promise.Promise<boolean> {
        browser.executeScript('window.scrollTo(0,0);');
        return this.laborWarning.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    isGridCellHighlighted(row, column: PricedItemsGridColumns): promise.Promise<boolean> {
        const pricedItemsPage = new PricedItemsPage();  
        if(column === PricedItemsGridColumns.NetPrice){
            return pricedItemsPage.getGridCell(row, PricedItemsGridColumns.NetPrice).getAttribute('class').then((className)=>{
                return className.includes('warning-cell-value') ? true : false;
            })
        }else{
            return pricedItemsPage.getGridCell(row, PricedItemsGridColumns.Labor).getAttribute('class').then((className)=>{
                return className.includes('warning-cell-value') ? true : false;
           })  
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

    async getRowNumbersWithMissingLabor(): promise.Promise<number[]> {
        const pricedItemsPage = new PricedItemsPage();
        const rowsWithMissingLabor = [];

        const noOfRows = await pricedItemsPage.getNumberOfAllDataRows();
        for (let rowIndex = 0; rowIndex <= noOfRows - 1; rowIndex++) {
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
                noOfRowsWithMissingInformation = noOfRowsWithMissingInformation+1;
            }else{
                noOfRowsWithMissingInformation = noOfRowsWithMissingInformation +1;
            }
        }
        return noOfRowsWithMissingInformation;
    }
    //created this function just to make script more readable
    showAllItems() {
        this.showItemsLink.click();
    }
    //created this function just to make script more readable
    showItemsWithMissingInformation() {
        this.showItemsLink.click();
    }      

    async enterNetPriceForAllRowsWithMissingNetPrice() {
        const pricedItemsPage = new PricedItemsPage();
        const rowNumbersWithMissingNetPrice = await this.getRowNumbersWithMissingNetPrice();
        rowNumbersWithMissingNetPrice.forEach(async (rowNumber) => {
            await pricedItemsPage.enterNewValueInGridCell(rowNumber, PricedItemsGridColumns.NetPrice, '9.00');
        })
        browserWaitUntilInvisibilityOf(this.netPriceWarning, 10000);
    }

    async enteLaborForAllRowsWithMissingLabor() {
        const pricedItemsPage = new PricedItemsPage();
        const rowNumbersWithMissingLabor = await this.getRowNumbersWithMissingLabor();
        rowNumbersWithMissingLabor.forEach(async (rowNumber) => {
            await pricedItemsPage.enterNewValueInGridCell(rowNumber, PricedItemsGridColumns.Labor, '0.250');
        })
        browserWaitUntilInvisibilityOf(this.laborWarning, 5000);
    }
}