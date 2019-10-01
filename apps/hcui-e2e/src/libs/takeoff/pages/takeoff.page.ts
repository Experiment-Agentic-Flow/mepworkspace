import { browser, by, promise } from 'protractor';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';


export class TakeoffPage {
    static pageUrl = browser.baseUrl + '/takeoff';

    menuButton = browser.element(by.id('verticalMenuOpen'));
    drawingsDropDownLink = browser.element(by.css('[data-test="drawings-link"]'));
    systemsDropDownLink = browser.element(by.css('[data-test="systems-link"]'));
    takeoffDropDownLink = browser.element(by.css('[data-test="takeoff-link"]'));
    ticksheetDropDownLink = browser.element(by.css('[data-test="ticksheet-link"]'));
    summaryDropDownLink = browser.element(by.css('[data-test="summary-link"]'));
    navigateSummaryButton = browser.element(by.id('btnNavigateSummary'));
    beginTakeoffButton = browser.element(by.id('btnBeginTakeoff'));

    async clickBeginTakeoffButton(): Promise<void> {
        await this.beginTakeoffButton.click();
        const ec = browser.ExpectedConditions;
        await browser.wait(ec.or(
            ec.urlIs(browser.baseUrl + '/ticksheet'),
            ec.urlIs(browser.baseUrl + '/takeoff')), 120000);
    }

    async hasPageLoaded() {
        const ec = browser.ExpectedConditions;
        await <any>browser.wait(ec.or(ec.urlIs(TakeoffPage.pageUrl), ec.urlContains('ticksheet')), 120000);
    }

    isMenuButtonDisplayed(): any {
        this.menuButton.isDisplayed().then(() => {
            return true;
        }, () => {
            return false
        })
    }

    async clickMenuButton(): Promise<void> {
        await this.menuButton.click();        
    }

    async clickDrawingsLink(waitForLoad = true) {
        await browser.actions().mouseMove(this.drawingsDropDownLink).perform();
        await this.drawingsDropDownLink.click();

        if (waitForLoad) await browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 120000);
    }

    async clickSummaryLink() {
        await this.summaryDropDownLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/summary', 20000);
    }

    async clickSystmesLink() {
        await this.systemsDropDownLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 12000);
    }
}

