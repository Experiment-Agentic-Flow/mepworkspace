import { browser, by, ExpectedConditions } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf } from '../../../libs/common/utils/browser-wait-helper.util';

export class SecondaryNavigationPage {
    estimateLink = browser.element(by.id('btnBackEstimates'));
    drawingsLink = browser.element(by.id('Drawings'));
    systemsLink = browser.element(by.id('Systems'));
    takeoffLink = browser.element(by.id('Takeoff'));
    summaryLink = browser.element(by.id('Summary'));
    ticksheetLink = browser.element(by.id('Ticksheet'));
    trimbleLogo = browser.element(by.id('logo_hide'));
    secondaryNavRow = browser.element(by.css('body > div > mep-root > mep-parentnav > div'));

    clickSummaryLink() : any {
        this.summaryLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/summary', 120000)
    }

    clickTrimbleLogo() : any {
        this.trimbleLogo.click();
        browserWaitUntilVisibilityOf(this.drawingsLink,120000);
    }
        
    clickEstimateLink(): any {
        this.estimateLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/estimates', 120000);
    }

    clickDrawingsLink(): any {
        this.drawingsLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 120000);
    }

    clickSystemsLink(): any {
        this.systemsLink.click();
<<<<<<< HEAD
        browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 10000);
=======
        browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 120000);
>>>>>>> develop
    }

    clickTicksheetLink(): any {
        this.ticksheetLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/ticksheet', 120000);
    }

    clickTakeoffLink(): any {
        this.takeoffLink.click();
<<<<<<< HEAD
        const takeoffUrl = ExpectedConditions.urlIs(browser.baseUrl + '/takeoff');
        const ticksheetUrl = ExpectedConditions.urlIs(browser.baseUrl + '/ticksheet');
        browser.wait(ExpectedConditions.or(takeoffUrl, ticksheetUrl), 10000);
=======
        browserWaitUntilUrlIs(browser.baseUrl + '/takeoff', 120000);
>>>>>>> develop
    }
    
    isSecondaryNavRowDisplayed() : any {
        this.secondaryNavRow.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false
        })
    }

    isDrawingLinkDisplayed(): any {
        this.drawingsLink.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false
        })
    }

    isSystemsLinkDisplayed() : any {
        this.systemsLink.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false
        })
    }

    isTicksheetLinkDisplayed() : any {
        this.ticksheetLink.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false
        })
    }

    isTakeoffLinkDisplayed() : any {
        this.takeoffLink.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false
        })
    }



}
