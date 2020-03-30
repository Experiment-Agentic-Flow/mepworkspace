import { browser, by, ExpectedConditions, protractor } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilElementIsClickable, browserWaitUntilUrlContains } from '../../../libs/common/utils/browser-wait-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';

export class SecondaryNavigationPage {
    truestLogo = browser.element(by.id("logo"));
    estimateLink = browser.element(by.id('btnBackEstimates'));
    drawingsLink = browser.element(by.css('[data-test="drawings-link"]'));
    systemsLink = browser.element(by.css('[data-test="systems-link"]'));
    takeoffLink = browser.element(by.css('[data-test="takeoff-link"]'));
    summaryLink = browser.element(by.css('[data-test="summary-link"]'));
    closeoutLink = browser.element(by.css('[data-test="closeout-link"]'));
    secondaryNavRow = browser.element(by.css('body > div > mep-root > mep-parentnav > div'));
    ticksheetLink = browser.element(by.id('Ticksheet'));
    estimateSetUpLink = browser.element(by.id('Estimate Setup'));
    navigationLinkTexts = browser.element.all(by.css('.btn-link'));

    async isTruEstLogoDisplayed(): Promise<boolean> {
        return await this.truestLogo.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async getBrowserTitle(): Promise<string> {
        return await browser.getTitle();
    }

    async isEstimateSetUpLinkDisplayed(): Promise<boolean> {
        return await this.estimateSetUpLink.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async clickEstimateSetupLink(): Promise<void> {
        await this.estimateSetUpLink.click();
        await browserWaitUntilUrlContains(browser.baseUrl + '/estimate-setup/', 120000);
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

    async getNavigationLinkTexts(): Promise<any> {
        return await this.navigationLinkTexts.getText();
    }
}
