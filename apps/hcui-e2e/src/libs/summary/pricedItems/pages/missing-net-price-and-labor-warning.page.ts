import { browser, by, WebElement } from 'protractor';
import { PricedItemsPage, PricedItemsGridColumns } from './priced-items.page';

export class WarningsPage {
    warningBox = browser.element(by.css('[data-test="missing-information-warning"]'));
    hideDetailsLink = browser.element(by.css('[data-test="hide-details"]'))
    showDetailsLink = browser.element(by.css('[data-test="show-details"]'))
    netPriceWarning = this.warningBox.element(by.css('span[data-test^="net-price-"]'));
    netPricePluralWarning = this.warningBox.element(by.css('span[data-test="net-price-plural-warning"]'));
    netPriceSingularWarning = this.warningBox.element(by.css('span[data-test="net-price-singular-warning"]'));
    laborWarning = this.warningBox.element(by.css('span[data-test^="labor-"]'));
    laborPluralWarning = this.warningBox.element(by.css('span[data-test="labor-plural-warning"]'));
    laborSingularWarning = this.warningBox.element(by.css('span[data-test="labor-singular-warning"]'));
    showItemsLink = this.warningBox.element(by.css('[data-test^="show"]'));
    showAllItemsLink = this.warningBox.element(by.css('[data-test="show-all-items-link"]'));
    showTheseItemsLink = this.warningBox.element(by.css('[data-test="show-items-link"]'));

    async getNetPricePluralWarning(): Promise<string> {
        return await this.netPricePluralWarning.getText()
    }

    async getNetPriceSingularWarning(): Promise<string> {
        return await this.netPriceSingularWarning.getText()
    }

    async getShowItemsLinkText(): Promise<string> {
        return await this.showItemsLink.getText();
    }

    async clickShowTheseItemsLink(): Promise<void> {
        await this.showTheseItemsLink.click();
    }

    async clickShowAllItemsLink(): Promise<void> {
        await this.showAllItemsLink.click();
    }

    async getLaborPluralWarning(): Promise<string> {
        return await this.laborPluralWarning.getText();
    }

    async getLaborSingularWarning(): Promise<string> {
        return await this.laborSingularWarning.getText();
    }

    async clickShowDetailsLink(): Promise<void> {
        await this.showDetailsLink.click();
    }
    
    async isNetPriceWarningDisplayed(): Promise<boolean> {
        await browser.executeScript('window.scrollTo(0,0);');
        return await this.netPriceWarning.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isLaborWarningDisplayed(): Promise<boolean> {
        await browser.executeScript('window.scrollTo(0,0);');
        return await this.laborWarning.isDisplayed().then(()=>{
            return true;
        }, () => {
            return false;
        })
    }

    async isGridCellHighlighted(row, column: PricedItemsGridColumns): Promise<boolean> {
        const pricedItemsPage = new PricedItemsPage();
        if (column === PricedItemsGridColumns.NetPrice) {
            await browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(row, PricedItemsGridColumns.NetPrice));
            const className = await pricedItemsPage.getGridCell(row, PricedItemsGridColumns.NetPrice).getAttribute('class');
            return className.includes('warning-cell-value') ? true : false;
        }
        else {
            await browser.executeScript('arguments[0].scrollIntoView()', pricedItemsPage.getGridCell(row, PricedItemsGridColumns.Labor));
            const className = await pricedItemsPage.getGridCell(row, PricedItemsGridColumns.Labor).getAttribute('class');
            return className.includes('warning-cell-value') ? true : false;
        }
    }

    async enterNetPriceForAllRowsWithMissingNetPrice(): Promise<void> {
        let missingPriceCell: WebElement;
        while(missingPriceCell = await this.findFirstMissingPrice()) {
            await missingPriceCell.click();
            const element = await browser.findElement(by.css('td .dx-texteditor-input'));
            await element.sendKeys('9\n');
        }
    }

    private async findFirstMissingPrice(): Promise<WebElement> {
        const missing = await browser.findElements(by.css('.warning-cell-value[data-test-field="netPrice"]'));
        return missing.length > 0 ? missing[0] : null;
    }

    private async findFirstMissingLabor(): Promise<WebElement> {
        const missing = await browser.findElements(by.css('.warning-cell-value[data-test-field="laborHours"]'));
        return missing.length > 0 ? missing[0] : null;
    }

    async enterLaborForAllRowsWithMissingLabor(): Promise<void> {
        let missingLaborCell: WebElement;
        while(missingLaborCell = await this.findFirstMissingLabor()) {
            await missingLaborCell.click();
            const element = await browser.findElement(by.css('td .dx-texteditor-input'));
            await element.sendKeys('2.500\n');
        }
    }
}