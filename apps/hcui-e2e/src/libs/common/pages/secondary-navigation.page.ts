import { browser, by, ExpectedConditions, protractor } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilElementIsClickable } from '../../../libs/common/utils/browser-wait-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';

export class SecondaryNavigationPage {
    estimateLink = browser.element(by.id('btnBackEstimates'));
    drawingsLink = browser.element(by.id('Drawings'));
    systemsLink = browser.element(by.id('Systems'));
    takeoffLink = browser.element(by.id('Takeoff'));
    summaryLink = browser.element(by.id('Summary'));
    ticksheetLink = browser.element(by.id('Ticksheet'));
    closeoutLink = browser.element(by.id('Closeout'));
    secondaryNavRow = browser.element(by.css('body > div > mep-root > mep-parentnav > div'));
    estimateSetUpLink = browser.element(by.id('Estimate Setup'));
    navigationLinkTexts = browser.element.all(by.css('.btn-link'));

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

    async clickEstimateLink(estimateName: string) {
        const estimatesPage = new EstimatesPage();
        await this.estimateLink.click();
        await browserWaitUntilElementIsClickable(estimatesPage.getEstimateCardElement(estimateName), 120000);
    }

    async clickDrawingsLink() {
        await this.drawingsLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 120000);
    }

    async clickSystemsLink() {
        await this.systemsLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/systems', 120000);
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

    async clickCloseoutLink() {
        await this.closeoutLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/closeout', 120000);
    }

    async getNavigationLinkTexts():Promise<any>{
        return await this.navigationLinkTexts.getText();
    }
}
