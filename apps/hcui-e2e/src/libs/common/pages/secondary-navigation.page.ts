import { browser, by, ExpectedConditions, protractor } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilElementIsClickable, browserWaitUntilUrlContains } from '../../../libs/common/utils/browser-wait-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';

export class SecondaryNavigationPage {
    truestLogo = browser.element(by.id('logo'));
    estimateLink = browser.element(by.id('btnBackEstimates'));
    drawingsLink = browser.element(by.id('drawings-link'));
    scheduleItemsLink = browser.element(by.id('scheduleitems-link'));
    systemsLink = browser.element(by.id('systems-link'));
    takeoffLink = browser.element(by.id('takeoff-link'));
    summaryLink = browser.element(by.id('summary-link'));
    closeoutLink = browser.element(by.id('closeout-link'));
    secondaryNavRow = browser.element(by.css('body > div > mep-root > mep-parentnav > div'));
    ticksheetLink = browser.element(by.id('Ticksheet'));
    estimateSetUpLink = browser.element(by.id('estimate-setup-link'));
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
        const currentIrl = await browser.getCurrentUrl();
        if (currentIrl.includes('/estimate-setup')) { } 
        else{
            await this.estimateSetUpLink.click();
        }
        await browserWaitUntilUrlContains(browser.baseUrl + '/estimate-setup/', 120000);
    }

    async clickScheduleItemsLink(): Promise<void> {
        const currentIrl = await browser.getCurrentUrl();
        if (currentIrl.includes('/estimate-setup')) { 
            await this.scheduleItemsLink.click();
        } 
        else{
            await this.estimateSetUpLink.click();
            await this.scheduleItemsLink.click();
        }
        await browserWaitUntilUrlContains(browser.baseUrl + '/estimate-setup/scheduleitems', 120000);
    }

    async clickSummaryLink(): Promise<void> {
        await this.summaryLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/summary', 120000)
    }

    async clickEstimateLink(estimateName: string): Promise<void> {
        const estimatesPage = new EstimatesPage();
        await this.estimateLink.click();
        await browserWaitUntilElementIsClickable(estimatesPage.getEstimateCardElement(estimateName), 120000);
    }

    async clickDrawingsLink(): Promise<void> {
        const currentIrl = await browser.getCurrentUrl();
        if (currentIrl.includes('/estimate-setup')) {
            await this.drawingsLink.click();
        } else {
            await this.estimateSetUpLink.click();
            await this.drawingsLink.click();
        }
        await browserWaitUntilUrlIs(browser.baseUrl + '/estimate-setup/drawings', 120000);
    }

    async clickSystemsLink(): Promise<void> {
        const currentIrl = await browser.getCurrentUrl();
        if (currentIrl.includes('/estimate-setup')) {
            await this.systemsLink.click();
        }else {
            await this.estimateSetUpLink.click();
            await this.systemsLink.click();
        } 
        await browserWaitUntilUrlIs(browser.baseUrl + '/estimate-setup/systems', 120000);
    }

    async clickTakeoffLink(): Promise<void> {
        await this.takeoffLink.click();

        const takeoffUrl = ExpectedConditions.urlIs(browser.baseUrl + '/takeoff');
        const ticksheetUrl = ExpectedConditions.urlIs(browser.baseUrl + '/ticksheet');
        await browser.wait(ExpectedConditions.or(takeoffUrl, ticksheetUrl), 120000);
    }

    async clickCloseoutLink(): Promise<void> {
        await this.closeoutLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/closeout', 120000);
    }

    async getNavigationLinkTexts(): Promise<any> {
        return await this.navigationLinkTexts.getText();
    }
}
