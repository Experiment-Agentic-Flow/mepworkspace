import { browser, by, ElementFinder } from "protractor";
import { browserIsElementVisible, browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf, browserWaitUntilUrlIs } from "../../common/utils/browser-wait-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";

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

    getRequiredSystem(systemName): ElementFinder {
        return browser.element(by.cssContainingText('.system-select-name', '' + systemName))
    }

    getRequiredSavedSystem(systemName): ElementFinder {
        return browser.element(by.cssContainingText('.static-estimate-name', ' ' + systemName));
    }

    async clickBeginTakeoffButton(): Promise<void> {
        const takeoffPage = new TakeoffPage();
        
        await this.beginTakeoffButton.click();
        const ec = browser.ExpectedConditions;
        await browser.wait(ec.or(
            ec.urlIs(browser.baseUrl + '/ticksheet'),
            ec.urlIs(browser.baseUrl + '/takeoff')), 120000);
        const currentUrl = await browser.getCurrentUrl();
        if(currentUrl === browser.baseUrl + '/takeoff'){
            await browserWaitUntilElementIsClickable(takeoffPage.fullScreenLink, 120000);
        }
    }

    async clickAddSystemButton(systemName): Promise<void> {
        await browser.actions().mouseMove(this.addSystemButton).perform();
        await browserWaitUntilElementIsClickable(this.addSystemButton,120000);
        await this.addSystemButton.click();
        await browserWaitUntilElementIsClickable(this.getRequiredSystem(systemName), 120000);
    }

    async selectSystem(systemName: string): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.getRequiredSystem(systemName));
        await this.getRequiredSystem(systemName).click();
        await browserWaitUntilElementIsClickable(this.saveSystemButton, 120000);
    }

    async saveSelectedSystem(systemName): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.saveSystemButton);
        await this.saveSystemButton.click();
        await browser.executeScript("arguments[0].scrollIntoView()", this.addSystemButton);
        await browserWaitUntilElementIsClickable(this.addSystemButton, 120000);
    }

    async isUSDefaultSystemsDisplayed(): Promise<boolean> {
        return await this.defaultUSSysyems.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async saveSystemAfterSelection(savedSystemName: any): Promise<void> {
        await this.saveSystemButton.click();
        await browserWaitUntilVisibilityOf(savedSystemName, 120000);
    }
}