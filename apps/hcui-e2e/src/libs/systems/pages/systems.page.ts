import { browser, by, ElementFinder } from "protractor";
import { browserIsElementVisible, browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf, browserWaitUntilUrlIs } from "../../common/utils/browser-wait-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";

export class SystemsPage {
    takeoffButton = browser.element(by.id('btnBeginTakeoff'));
    defaultUSSysyems = browser.element(by.css(".static-estimate-name"));

    addSystemButton = browser.element(by.id('btnAddSystem'));
    addThisSystemButton = browser.element(by.id('btnSaveSystem'));
    createNewSystemButton = browser.element(by.id('btnCreateNewSystem'));
    saveChangesButton = browser.element(by.id('btnSaveSystem'));
    cancelSystemButton = browser.element(by.id('btnCancelSystem'));

    hotWaterUKSystem = browser.element(by.cssContainingText('.system-select-name', 'Hot water - Uk'));
    savedHotWaterUKSystem = browser.element(by.cssContainingText('.static-estimate-name', ' Hot water - Uk'));
    beginTakeoffButton = browser.element(by.id('btnBeginTakeoff'));
    addedSystemsList = browser.element(by.id('main-content')).element(by.tagName('mep-picklist')).element(by.tagName('mep-systemhostlist')).element(by.tagName('dx-list'));
    allAddedSystems = this.addedSystemsList.all(by.css('div[class^="dx-item dx-list-item"]'));
    selectedSystem = this.addedSystemsList.all(by.css('div[class^="dx-item dx-list-item dx-list-item-selected"]')).first();
    selectedSystemNameHolder = this.selectedSystem.element(by.css('div[class="system-select-holder"]'));
    inputBoxOfSelectedSystem = this.selectedSystem.element(by.tagName('dx-text-box')).element(by.tagName('input'));

    getRequiredSystem(systemName): ElementFinder {
        return browser.element(by.cssContainingText('.system-select-name', '' + systemName))
    }

    getRequiredSavedSystem(systemName): ElementFinder {
        return browser.element(by.cssContainingText('.static-estimate-name', ' ' + systemName));
    }

    async clickCreateNewSystemButton(): Promise<void> {
        await this.createNewSystemButton.click();
        await browserWaitUntilElementIsClickable(this.addThisSystemButton, 120000);
    }

    async enterNewSystemName(newSystemName: string): Promise<void> {
        await this.selectedSystemNameHolder.click();
        await this.inputBoxOfSelectedSystem.clear();
        await this.inputBoxOfSelectedSystem.sendKeys(newSystemName);
    }

    async selectSystemForEditing(systemName: string): Promise<void> {
        await this.allAddedSystems.filter(async (systems)=>{
            const addedSystemName = await systems.element(by.className('static-estimate-name')).getText();
            return addedSystemName === systemName;
        }).first().click();
        await browser.executeScript('window.scrollTo(0, document.body.scrollHeight);');
        await browserWaitUntilElementIsClickable(this.saveChangesButton, 120000);
    }

    async getNumberOfAllAddedSystems(): Promise<number> {
        return this.allAddedSystems.count();
    }

    async clickBeginTakeoffButton(): Promise<void> {
        await this.beginTakeoffButton.click();
        const ec = browser.ExpectedConditions;
        await browser.wait(ec.or(
            ec.urlIs(browser.baseUrl + '/ticksheet'),
            ec.urlIs(browser.baseUrl + '/takeoff')), 120000);
    }

    async clickAddSystemButton(systemName): Promise<void> {
        await this.addSystemButton.click();
        await browserWaitUntilElementIsClickable(this.getRequiredSystem(systemName), 120000);
    }

    async selectSystem(systemName: string): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.getRequiredSystem(systemName));
        await this.getRequiredSystem(systemName).click();
        await browserWaitUntilElementIsClickable(this.createNewSystemButton, 120000);
    }

    async saveSelectedSystem(): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.addThisSystemButton);
        await this.addThisSystemButton.click();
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

    // async saveSystemAfterSelection(savedSystemName: any): Promise<void> {
    //     await this.saveSystemButton.click();
    //     await browserWaitUntilVisibilityOf(savedSystemName, 120000);
    // }
}