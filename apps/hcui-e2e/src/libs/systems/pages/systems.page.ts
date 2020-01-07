import { browser, by, ElementFinder } from "protractor";
import { browserIsElementVisible, browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf, browserWaitUntilUrlIs } from "../../common/utils/browser-wait-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { browserWaitUntilInvisibilityOf } from "common_e2e_files/utils/browser-wait-helper.util";

export enum ItemLists {
    CopperTypeL955Solder = "Copper, Type L, 95/5 Solder",
    MalleableIronBlack150Thread = "Malleable Iron, Black, 150#, Thread",
    CarbonSteelStdWtGroove = "Carbon Steel, Std Wt, Groove",
    CarbonSteelStdWtButtWeld = "Carbon Steel, Std Wt, Butt Weld",
    CopperTypeLPress = "Copper, Type L, Press",
    PVCSCH80SolventCement = 'PVC, SCH 80, Solvent Cement',
};
export class SystemsPage {
    defaultUSSysyems = browser.element(by.css(".static-estimate-name"));

    addSystemButton = browser.element(by.id('btnAddSystem'));
    addThisSystemButton = browser.element(by.id('btnSaveSystem'));
    createNewSystemButton = browser.element(by.id("btnCreateNewSystem"));
    saveSystemButton = browser.element(by.id('btnSaveSystem'));
    cancelSystemButton = browser.element(by.id('btnCancelSystem'));
       
    beginTakeoffButton = browser.element(by.id('btnBeginTakeoff'));
        
    selectSystemInputBox = browser.element(by.id('systemSelect')).element(by.css('div[class="ng-select-container"]')).element(by.css('div[class="ng-input"]')).element(by.tagName('input'));
    addItemLink = browser.element(by.cssContainingText('span.ng-tag-label', 'Add item'));
    addItemListButton = browser.element(by.id('btnAddMaterialNew'));
    allItemListOptions = browser.element.all(by.css('[class="dx-item dx-list-item"]'));
    itemListDropDownBox = browser.element(by.id('materialSelector'));
    itemListDropDownList = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]'));

    getRequiredSystem(systemName): ElementFinder {
        return browser.element(by.cssContainingText('.system-select-name', '' + systemName))
    }

    getRequiredSavedSystem(systemName): ElementFinder {
        return browser.element(by.cssContainingText('.static-estimate-name', ' ' + systemName));
    }

    async clickBeginTakeoffButton(): Promise<void> {
        await this.beginTakeoffButton.click();
        const ec = browser.ExpectedConditions;
        await browser.wait(ec.or(
            ec.urlIs(browser.baseUrl + '/ticksheet'),
            ec.urlIs(browser.baseUrl + '/takeoff')), 120000);
    }

    async clickAddSystemButton(): Promise<void> {
        await this.addSystemButton.click();
    }

    async selectSystem(systemName: string): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.getRequiredSystem(systemName));
        await this.getRequiredSystem(systemName).click();
        await browserWaitUntilElementIsClickable(this.createNewSystemButton, 120000);
    }

    
    async clickCreateNewSystemButton(): Promise<void> {
        await this.createNewSystemButton.click();
        await browserWaitUntilElementIsClickable(this.addThisSystemButton, 120000);
    }

    async saveSelectedSystem(): Promise<void> {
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

    async isSystemSavedAndDisplayed(systemName: string): Promise<boolean> {
        return await this.getRequiredSavedSystem(systemName).isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }

    async saveSystemAfterSelection(savedSystemName: string): Promise<void> {
        await this.saveSystemButton.click();
        await browserWaitUntilVisibilityOf(savedSystemName, 120000);
    }

    async enterNewCustomSystemName(systemName: string): Promise<void> {
        await this.selectSystemInputBox.sendKeys(systemName);
        await browserWaitUntilVisibilityOf(this.addItemLink, 120000);
    }

    async clickAddItemLink(): Promise<void> {
        await this.addItemLink.click();
        await browserWaitUntilElementIsClickable(this.createNewSystemButton, 12000);
    }

    async clickAddItemListButton(): Promise<void> {
        await this.addItemListButton.click();
    }

    async clickItemListDropDownBox() {
        await this.itemListDropDownBox.click();
        await browserWaitUntilVisibilityOf(this.itemListDropDownList, 120000);
    }

    async selectItemList(itemList: ItemLists): Promise<void> {
        await this.allItemListOptions.filter(async (itemListOption) => {
            const itemListDescription = await itemListOption.getText();
            return itemListDescription === itemList;
        }).first().click();
    }




}

