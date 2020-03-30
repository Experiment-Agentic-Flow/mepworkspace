import { browser, by, promise, ElementFinder,ElementArrayFinder } from 'protractor';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';

export class SummaryPage {
    pricedItemsLink = browser.element(by.id('main-content')).element(by.css('[data-test="priced-items-link"]'));
    quotedItemsLink = browser.element(by.id('main-content')).element(by.css('[data-test="quoted-items-link"]'))
    drawingsLink = browser.element(by.id('drawings-link'));
    summaryMaterialValue = browser.element(by.css('[data-test="total-material"]'));
    priceHeader = browser.element(by.css('[data-test-header="price"]'));
    netPriceHeader = browser.element(by.css('[data-test-header="netPrice"]'));
    totalPriceHeader = browser.element(by.css('[data-test-header="totalPrice"]'));
    nextCloseoutButton = browser.element(by.css('[data-test="button-next"]'));
    labourHeader = browser.element(by.css('[data-test-header="laborHours"]'));
    totalLabourHeader = browser.element(by.css('[data-test-header="totalLabor"]'));
    summaryLabour = browser.element.all(by.css('.total-title')).first();
    manufacturerHeader = browser.element(by.css('[data-test-header="manufacturer"]'));
    searchBox = browser.element(by.css('.dx-searchbox .dx-texteditor-input'));
    searchClearIcon = browser.element(by.css('.dx-icon-clear'));

    getAllManufacturers(): ElementArrayFinder { return browser.element.all(by.css('[data-test-field="manufacturer"]')) };
    getManufacturerGroups():ElementArrayFinder{return browser.element.all(by.css('[data-test-group-header="manufacturer"]'))};

    clickPricedItemsLink() : void {
        browser.actions().mouseMove(this.pricedItemsLink).perform();
        this.pricedItemsLink.click();
    }

    clickQuotedItemsLink() : void {
        browser.actions().mouseMove(this.quotedItemsLink).perform();
        this.quotedItemsLink.click();
    }

    clickDrawingsLink(): void {
        this.drawingsLink.click();
        browserWaitUntilUrlIs(browser.baseUrl +'/drawings', 5000);
    }

    clickNextCloseoutButton():void{
        this.nextCloseoutButton.click();
    }

    async getSummaryMaterial(): Promise<string> {
        return await this.summaryMaterialValue.getText();
    }

    async getPriceHeader(): Promise<string> {
        return await this.priceHeader.getText();
    }

    async getNetPriceHeader(): Promise<string> {
        return await this.netPriceHeader.getText();
    }

    async getTotalPriceHeader(): Promise<string> {
        return await this.totalPriceHeader.getText();
    }

    async getLabourHeader(): Promise<string> {
        return await this.labourHeader.getText();
    }

    async getTotalLabourHeader(): Promise<string> {
        return await this.totalLabourHeader.getText();
    }

    async getSummaryLabour(): Promise<string> {
        return await this.summaryLabour.getText();
    }

    async getNextCloseOutButtonText(): Promise<string> {
        return await this.nextCloseoutButton.getText();
    }

    async clickManufacturerHeader(): Promise<void> {
        await this.manufacturerHeader.click();
    }

    async getManufacturerName(index:number): Promise<string> {
        return await this.getAllManufacturers().get(index).getText();
    }

    async getManufacturerCount(): Promise<number> {
        return await this.getAllManufacturers().count();
    }

    async enterSearchText(searchText): Promise<void> {
        await this.searchBox.click();
        await this.searchBox.clear();
        await this.searchBox.sendKeys(searchText);
    }

    async clickSearchClearIcon(): Promise<void> {
        await this.searchClearIcon.click();
    }

    async getManufacturerGroupCount(): Promise<number> {
        return await this.getManufacturerGroups().count();
    }

    async getGroupedManufaturerValues(index:number):Promise<string>{
        return await this.getManufacturerGroups().get(index).getAttribute('data-test-group-value');
    }

}