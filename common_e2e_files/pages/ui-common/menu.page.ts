import { ElementArrayFinder, ElementFinder } from 'protractor/built/element'; 
import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class MenuPage {
 

 
    drawingsLink = element(by.id('Drawings'));
    systemsLink = element(by.id('Systems'));
    takeoffLink = element(by.id('Takeoff'));
    ticksheetLink = element(by.css('[ng-reflect-router-link="//ticksheet"]'));
    closeoutLink = element(by.id('Closeout'));
    itemsLlink = element(by.css('[ng-reflect-router-link="//item"]'));
    backToEstimatesLink = element(by.id('btnBackEstimates'));
    signOutLink = element(by.id('user'));
    viewAllEstimatesLine = element(by.css('[ng-reflect-router-link="/estimates"]'));
    summaryLink = element(by.id('Summary'));
    


    static timeout = 10000;
        
    

    public async clickDrawingsLink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.drawingsLink);

        await this.drawingsLink.click();

    };

    public async clickSystemsLink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.systemsLink);

        await this.systemsLink.click();

    };

    public async clickTakeoffLink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.takeoffLink);

        await this.takeoffLink.click();

    };

    public async clickTicksheetLink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.ticksheetLink);

        await this.ticksheetLink.click();

    };
    
    public async clickCloseoutLink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        //await browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.closeoutLink);

        await this.closeoutLink.click();

    };

    public async clickItemsLlink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.itemsLlink);

        await this.itemsLlink.click();

    };

    public async clickBackToEstimatesLink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.backToEstimatesLink);

        await this.backToEstimatesLink.click();

    };

    public async clickSignOutLink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.signOutLink);

        await this.signOutLink.click();

    };

    public async clickViewAllEstimatesLine(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.viewAllEstimatesLine);

        await this.viewAllEstimatesLine.click();

    };

    public async clickSummaryLink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        
        await this.summaryLink.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.summaryLink);

        await this.summaryLink.click();

    };
 
}; // end MenuPage