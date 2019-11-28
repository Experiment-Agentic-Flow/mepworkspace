import { browser, by, ExpectedConditions, protractor } from 'protractor';
import { browserWaitUntilUrlIs } from '../../../libs/common/utils/browser-wait-helper.util';

export class SecondaryNavigationPage {
    estimateLink = browser.element(by.id('btnBackEstimates'));
    drawingsLink = browser.element(by.id('Drawings'));
    systemsLink = browser.element(by.id('Systems'));
    takeoffLink = browser.element(by.id('Takeoff'));
    summaryLink = browser.element(by.id('Summary'));
    ticksheetLink = browser.element(by.id('Ticksheet'));
    secondaryNavRow = browser.element(by.css('body > div > mep-root > mep-parentnav > div'));
    estimateSetUpLink = browser.element(by.id('Estimate Setup'));

    async isEstimateSetUpLinkDisplayed() {
        return await this.estimateSetUpLink.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })

    }

    async clickSummaryLink() {
        await this.summaryLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/summary', 120000)
    }

    async clickEstimateLink(waitForLoad = true) {
        await this.estimateLink.click();
        if (waitForLoad) return browserWaitUntilUrlIs(browser.baseUrl + '/estimates', 120000);
    }

    async clickDrawingsLink(waitForLoad = true) {
        await this.drawingsLink.click();
        if (waitForLoad) await browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 120000);
    }

    async clickSystemsLink() {
        await this.systemsLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 120000);
    }

    async clickTicksheetLink() {
        await this.ticksheetLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/ticksheet', 120000);
    }

    async clickTakeoffLink() {
        await this.takeoffLink.click();

        const takeoffUrl = ExpectedConditions.urlIs(browser.baseUrl + '/takeoff');
        const ticksheetUrl = ExpectedConditions.urlIs(browser.baseUrl + '/ticksheet');
        await browser.wait(ExpectedConditions.or(takeoffUrl, ticksheetUrl), 120000);

    }
}
