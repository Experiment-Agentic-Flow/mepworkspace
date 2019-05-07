import { browser, by } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf } from '../../../libs/common/utils/browser-wait-helper.util';

export class SecondaryNavigationPage {
    estimateLink = browser.element(by.id('btnBackEstimates'));
    drawingsLink = browser.element(by.id('Drawings'));
    systemsLink = browser.element(by.id('Systems'));
    takeoffLink = browser.element(by.id('Takeoff'));
    summaryLink = browser.element(by.css('a[data-test="summary-link"]'));
    ticksheetLink = browser.element(by.id('Ticksheet'));
    trimbleLogo = browser.element(by.id('logo_hide'));
    secondaryNavRow = browser.element(by.css('body > div > mep-root > mep-parentnav > div'));

    clickSummaryLink() : any {
        this.summaryLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/summary', 10000)
    }

    clickTrimbleLogo() : any {
        this.trimbleLogo.click();
        browserWaitUntilVisibilityOf(this.drawingsLink,2000);
    }
        
    clickEstimateLink(): any {
        this.estimateLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/estimates', 10000);
    }

    clickDrawingsLink(): any {
        this.drawingsLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 1000);
    }

    clickSystemsLink(): any {
        this.systemsLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 1000);
    }

    clickTicksheetLink(): any {
        this.ticksheetLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/ticksheet', 1000);
    }

    clickTakeoffLink(): any {
        this.takeoffLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/takeoff', 1000);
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
