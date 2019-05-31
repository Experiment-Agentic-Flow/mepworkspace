import { browser, by, promise } from 'protractor';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';

export class SummaryPage {
    pricedItemsLink = browser.element(by.id('main-content')).element(by.css('[data-test="priced-items-link"]'));
    quotedItemsLink = browser.element(by.id('main-content')).element(by.css('[data-test="quoted-items-link"]'))
    drawingsLink = browser.element(by.id('Drawings'));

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
}