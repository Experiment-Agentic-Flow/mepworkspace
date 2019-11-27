import { browser, by } from "protractor";
import { browserIsElementVisible, browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf, browserWaitUntilUrlIs } from "../../common/utils/browser-wait-helper.util";

export class SystemsPage {
    takeoffButton = browser.element(by.id('btnBeginTakeoff'));
    defaultUSSysyems = browser.element(by.css(".static-estimate-name"));
    addSystemButton = browser.element(by.id('btnAddSystem'));
    saveSystemButton = browser.element(by.id('btnSaveSystem'));
    cancelSystemButton = browser.element(by.id('btnCancelSystem'));
    chilledWaterSupplySystem = browser.element(by.cssContainingText('.system-select-name', 'Chilled Water (Supply)'));
    savedChilledWaterSupplySystem = browser.element(by.cssContainingText('.static-estimate-name', ' Chilled Water (Supply)'));
    hotWaterUKSystem = browser.element(by.cssContainingText('.system-select-name', 'Hot water - Uk'));
    savedHotWaterUKSystem = browser.element(by.cssContainingText('.static-estimate-name', ' Hot water - Uk'));
    beginTakeoffButton = browser.element(by.id('btnBeginTakeoff'));

    async clickBeginTakeoffButton(): Promise<void> {
        await this.beginTakeoffButton.click();
        const ec = browser.ExpectedConditions;
        await browser.wait(ec.or(
            ec.urlIs(browser.baseUrl + '/ticksheet'),
            ec.urlIs(browser.baseUrl + '/takeoff')), 120000);
    }

    async clickAddSystemButton(): Promise<void> {
        await this.addSystemButton.click();
        await browserWaitUntilElementIsClickable(this.cancelSystemButton, 120000);
    }

    async selectChilledWaterSupplySystem(): Promise<void> {
        await this.chilledWaterSupplySystem.click();
        await browserWaitUntilElementIsClickable(this.saveSystemButton, 120000);
    };

    async saveSelectedSystem(): Promise<void> {
        await this.saveSystemButton.click();
        await browserWaitUntilVisibilityOf(this.savedChilledWaterSupplySystem, 120000);
    }

    async isUSDefaultSystemsDisplayed() {
        return await this.defaultUSSysyems.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async selectSystem(systemName): Promise<void> {
        await systemName.click();
        await browserWaitUntilElementIsClickable(this.saveSystemButton, 120000);
    };

    async saveSystemAfterSelection(savedSystemName : any): Promise<void> {
        await this.saveSystemButton.click();
        await browserWaitUntilVisibilityOf(savedSystemName, 120000);
    }
}