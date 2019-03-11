import { browser, by, promise } from 'protractor';

export class SummaryPage {
    pricedItemsLink = browser.element(by.css('[data-test="priced-items-link"]'))
    quotedItemsLink = browser.element(by.id('Quoted Items'))

    clickPricedItemsLink() : void {
        this.pricedItemsLink.click();
    }

    clickQuotedItemsLink() : void {
        this.quotedItemsLink.click();
    }
}