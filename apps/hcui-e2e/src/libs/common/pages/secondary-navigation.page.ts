import { browser, by, ExpectedConditions, protractor } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilElementIsClickable, browserWaitUntilUrlContains } from '../../../libs/common/utils/browser-wait-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { navigateToCloseoutPage } from '../utils/navigation-helper.util';
import { CloseoutPage } from '../../closeout/pages/closeout.page';
import { CloseoutLaborPage } from '../../closeout/labor/pages/closeout-labor.page';
import { RateTables, CloseoutDirectLaborPage } from '../../closeout/labor/direct-labor/pages/closeout-direct-labor.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';

const closeoutPage = new CloseoutPage();
const closeoutLaborPage = new CloseoutLaborPage();
const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
export class SecondaryNavigationPage {
    truestLogo = browser.element(by.id('logo'));
    estimateLink = browser.element(by.id('btnBackEstimates'));
    takeoffLink = browser.element(by.id('takeoff-link'));
    summaryLink = browser.element(by.id('summary-link'));
    closeoutLink = browser.element(by.id('closeout-link'));
    secondaryNavRow = browser.element(by.css('body > div > mep-root > mep-parentnav > div'));
    ticksheetLink = browser.element(by.id('Ticksheet'));
    estimateSetUpLink = browser.element(by.id('estimate-setup-link'));
    navigationLinkTexts = browser.element.all(by.css('.btn-link'));
    systemsLink = browser.element(by.id('systems-link'));
    drawingsLink = browser.element(by.id('drawings-link'));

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

    async clickSystemsLink(): Promise<void> {
        await this.systemsLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/systems', 12000);
    }

    async clickDrawingsLink(): Promise<void> {
        await this.drawingsLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 10000);
    }

    async clickEstimateSetupLink(): Promise<void> {
        const currentIrl = await browser.getCurrentUrl();
        if (!currentIrl.includes('/estimate-setup')) {
            await this.estimateSetUpLink.click();
            await browserWaitUntilUrlContains(browser.baseUrl + '/estimate-setup/', 120000);
        }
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

    async navigateToCloseoutDirectLaborPage(): Promise<void> {
        await navigateToCloseoutPage();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await browser.sleep(1000);
    }

    async navigateToAverageCrewRatePage(): Promise<void> {
        await navigateToCloseoutPage();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await browser.sleep(1000);
        await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
    }

    async navigateToCalculatedCrewRatePage(): Promise<void> {
        await navigateToCloseoutPage();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await browser.sleep(1000);
        await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
    }

    async navigateToCloseoutIndirectLaborPage(): Promise<void> {
        await navigateToCloseoutPage();
        await closeoutLaborPage.startOrReviewIndirectLabor();
    }

    async navigateToCloseoutGeneralExpensesPage(): Promise<void> {
        await navigateToCloseoutPage();
        await closeoutPage.clickGeneralExpensesTab();
        await browser.sleep(1500);
    }

    async navigateToCloseoutRentalEquipmentPage(): Promise<void> {
        await navigateToCloseoutPage();
        await closeoutPage.clickRentalEquipmentTab();
        await browser.sleep(1000);
    }

    async navigateToCloseoutSubContractorsPage(): Promise<void> {
        await navigateToCloseoutPage();
        await closeoutPage.clickSubContractorsTab();
        await browser.sleep(1000);
    }
}
