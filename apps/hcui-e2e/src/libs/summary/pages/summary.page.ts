import { browser, by, promise } from 'protractor';

export class SummaryPage {
    pricedItemsLink = browser.element(by.id('main-content')).element(by.css('[data-test="priced-items-link"]'))
    quotedItemsLink = browser.element(by.id('main-content')).element(by.css('[data-test="quoted-items-link"]'))

    clickPricedItemsLink() : void {
        browser.actions().mouseMove(this.pricedItemsLink).perform();
        this.pricedItemsLink.click();
    }

    clickQuotedItemsLink() : void {
        browser.actions().mouseMove(this.quotedItemsLink).perform();
        this.quotedItemsLink.click();
    }
}