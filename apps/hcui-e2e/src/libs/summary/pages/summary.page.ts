import { browser, by, promise, ElementFinder } from 'protractor';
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
}