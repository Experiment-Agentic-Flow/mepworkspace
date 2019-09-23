import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';



export class SummaryPage {



    pricedItemsLink = browser.element(by.id('main-content')).element(by.css('[data-test="priced-items-link"]'));
    quotedItemsLink = browser.element(by.id('main-content')).element(by.css('[data-test="quoted-items-link"]'));
    nextCloseoutButton = element(by.id('anchorQuotedItems'));
    


    static timeout = 10000;



    public async clickPricedItemsLink() : Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SummaryPage.timeout, this.pricedItemsLink);

        await this.pricedItemsLink.click();

    };

    public async clickQuotedItemsLink() : Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SummaryPage.timeout, this.quotedItemsLink);

        await this.quotedItemsLink.click();

    };

    public async clickNextCloseoutButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SummaryPage.timeout, this.nextCloseoutButton);

        await this.nextCloseoutButton.click();

    };

}; // end SummaryPage