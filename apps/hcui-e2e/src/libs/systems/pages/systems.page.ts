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
    addNewItemList(arg0: string, CarbonSteelStdWtButtWeld: ItemLists) {
        throw new Error("Method not implemented.");
    }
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
    createNewSystemButton = browser.element(by.id("btnCreateNewSystem"));
    addthisButton = browser.element(by.id('btnSaveSystem'));
    selectSystemInputBox = browser.element(by.id('systemSelect')).element(by.css('div[class="ng-select-container"]')).element(by.css('div[class="ng-input"]')).element(by.tagName('input'));
    linkedText = browser.element(by.cssContainingText('span.ng-tag-label', 'Add item'));
    addItemList = browser.element(by.id('btnAddMaterialNew'));
    // itemListDropdown = browser.element(by.css('div[class="dx-texteditor-container"]')).element(by.css('div[class="dx-texteditor-buttons-container"]'));
    //itemListDropDownList = browser.element(by.css('[class="dx-scrollable-content"]')); 
    //itemListDropDownList = browser.element(by.id("dx-a89cfe9f-dc18-f510-5a67-452475d15a1f"));
    allItemListOptions = browser.element.all(by.css('[class="dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable dx-dropdowneditor-overlay-flipped"]'));

    
    getPickListItem(pickListItem): ElementFinder {
        return browser.element(by.cssContainingText('.dx-item dx-list-item', '' + pickListItem))
    }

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

    async clickAddSystemButton(systemName: string): Promise<void> {
        await this.addSystemButton.click();
        await browserWaitUntilElementIsClickable(this.getRequiredSystem(systemName), 120000);
    }

    async selectSystem(systemName: string): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.getRequiredSystem(systemName));
        await this.getRequiredSystem(systemName).click();
        await browserWaitUntilElementIsClickable(this.createNewSystemButton, 120000);
    }

    // async selectPickList(pickList:string):Promise<void>{
    //     await browser.executeScript("arguments[0].scrollIntoView()", this.getPickListItem(pickList));
    //     await this.getPickListItem(pickList).click();
    //     await browserWaitUntilElementIsClickable(this.addthisButton, 120000);

    // }

    async clickCreateNewSystemButton(): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.createNewSystemButton);
        await this.createNewSystemButton.click();
        await browserWaitUntilElementIsClickable(this.addthisButton, 120000);
    }

    async saveSelectedSystem() {
        await browser.executeScript("arguments[0].scrollIntoView()", this.addthisButton);
        await this.addthisButton.click();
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

    async typeSelectSystemInputBox(systemName: any) {
        await this.selectSystemInputBox.sendKeys(systemName);
        await browserWaitUntilVisibilityOf(this.linkedText, 120000);

    }

    async clickLinkedText() {
        await this.linkedText.click();
        await browserWaitUntilVisibilityOf(this.createNewSystemButton, 12000);
    }

    async clickAddItemList() {
        await this.addItemList.click();
        //await browserWaitUntilVisibilityOf(this.itemListDropdown, 12000);
    }

    async selectItemList(itemList: ItemLists): Promise<void> {
        await this.allItemListOptions.filter(async (itemListOption) => {
            const itemListDescription = await itemListOption.getText();
            return itemListDescription === itemList;
        }).first().click();
    }




}

