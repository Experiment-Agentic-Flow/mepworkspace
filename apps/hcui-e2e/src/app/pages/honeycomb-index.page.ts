import { browser, by } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf } from '../../libs/common/utils/browser-wait-helper.util';

export class HoneycombIndexPage {
    drawingsLink = browser.element(by.id('Drawings'));
    estimateLink = browser.element(by.css('a[href="/estimates"]'));
    systemsLink = browser.element(by.id('Systems'));
    ticksheetLink = browser.element(by.id('Ticksheet'));
    takeoffLink = browser.element(by.id('Takeoff'));
    userAvatar = browser.element(by.id('userAvatar'));
    selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]'));
    allSelectedEstimates = browser.element.all(by.css('[data-test="selected-estimate-name"]'));    
    secondaryNavRow = browser.element(by.css('body > div > mep-root > mep-parentnav > div'));
    trimbleLogo = browser.element(by.id('logo_hide'));

    clickTrimbleLogo() : any {
        this.trimbleLogo.click();
        browserWaitUntilVisibilityOf(this.drawingsLink,2000);
    }

    getAllSelectedEstimatesNumber() : any {
        return this.allSelectedEstimates.count();
    }
    
    getSelectedEstimateName() : any {
        return this.selectedEstimateName.getText();
    }
    
    clickDrawingsLink(): any {
        this.drawingsLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 1000);
    }

    clickSystemsLink(): any {
        this.systemsLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/material', 1000);
    }

    clickTicksheetLink(): any {
        this.ticksheetLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/ticksheet', 1000);
    }

    clickTakeoffLink(): any {
        this.takeoffLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/takeoff', 1000);
    }

    clickEstimateLink(): any {
        this.estimateLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/estimates', 10000);
    }

    isSecondaryNavRowDisplayed() : any {
        if(this.secondaryNavRow.isDisplayed()) return true;
        else return false;
    }

    isDrawingLinkDisplayed(): any {
        if(this.drawingsLink.isPresent()) return true;
        else return false;
    }

    isSystemsLinkDisplayed() : any {
        if(this.systemsLink.isPresent()) return true;
        else return false;
    }

    isTicksheetLinkDisplayed() : any {
        if(this.ticksheetLink.isPresent()) return true;
        else return false;
    }

    isTakeoffLinkDisplayed() : any {
        if(this.takeoffLink.isPresent()) return true;
        else return false;
    }

}