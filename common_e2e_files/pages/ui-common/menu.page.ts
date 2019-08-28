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
        
    

    public clickDrawingsLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.drawingsLink);

        this.drawingsLink.click();

    };

    public clickSystemsLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.systemsLink);

        this.systemsLink.click();

    };

    public clickTakeoffLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.takeoffLink);

        this.takeoffLink.click();

    };

    public clickTicksheetLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.ticksheetLink);

        this.ticksheetLink.click();

    };
    
    public clickCloseoutLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.closeoutLink);

        this.closeoutLink.click();

    };

    public clickItemsLlink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.itemsLlink);

        this.itemsLlink.click();

    };

    public clickBackToEstimatesLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.backToEstimatesLink);

        this.backToEstimatesLink.click();

    };

    public clickSignOutLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.signOutLink);

        this.signOutLink.click();

    };

    public clickViewAllEstimatesLine(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.viewAllEstimatesLine);

        this.viewAllEstimatesLine.click();

    };

    public clickSummaryLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        this.summaryLink.click();
        browserWaitHelper.browserWaitUntilPresenceOf(MenuPage.timeout, this.summaryLink);

        this.summaryLink.click();

    };
 
}; // end MenuPage