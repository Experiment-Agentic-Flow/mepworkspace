import { browser, by } from 'protractor';
import { browserWaitUntilUrlIs } from '../../libs/common/utils/browser-wait-helper.util';

export class HoneycombIndexPage {
    drawingsLink = browser.element(by.css('a[href="/drawings"]'));
    estimateLink = browser.element(by.css('a[href="/estimates"]'));
    systemsLink = browser.element(by.css('a[href="/material"]'));
    ticksheetLink = browser.element(by.css('a[href="/ticksheet"]'));
    takeoffLink = browser.element(by.css('a[href="/takeoff"]'));
    userAvatar = browser.element(by.id('userAvatar'));
    selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]'));
    allSelectedEstimates = browser.element.all(by.css('[data-test="selected-estimate-name"]'));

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
}