import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';



export class SummaryPage {



    pricedItemsLink = browser.element(by.id('main-content')).element(by.css('[data-test="priced-items-link"]'));
    quotedItemsLink = browser.element(by.id('main-content')).element(by.css('[data-test="quoted-items-link"]'));
    nextCloseoutButton = element(by.id('anchorQuotedItems'));
    


    static timeout = 10000;



    public clickPricedItemsLink() : void {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SummaryPage.timeout, this.pricedItemsLink);

        this.pricedItemsLink.click();

    };

    public clickQuotedItemsLink() : void {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SummaryPage.timeout, this.quotedItemsLink);

        this.quotedItemsLink.click();

    };

    public clickNextCloseoutButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SummaryPage.timeout, this.nextCloseoutButton);

        this.nextCloseoutButton.click();

    };

}; // end SummaryPage