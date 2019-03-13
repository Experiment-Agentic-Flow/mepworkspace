import { browser, by, promise } from 'protractor';

export class SummaryPage {
    pricedItemsLink = browser.element(by.css('[data-test="priced-items-link"]'))
    quotedItemsLink = browser.element(by.css('[data-test="quoted-items-link"]'))

    clickPricedItemsLink() : void {
        this.pricedItemsLink.click();
    }

    clickQuotedItemsLink() : void {
        this.quotedItemsLink.click();
    }
}