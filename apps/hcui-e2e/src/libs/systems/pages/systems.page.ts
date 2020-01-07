import { browser, by, ElementFinder, ElementArrayFinder } from "protractor";
import { browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf, browserWaitUntilUrlIs } from "../../common/utils/browser-wait-helper.util";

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
    createNewSystemButton = browser.element(by.id('btnCreateNewSystem'));
    saveChangesButton = browser.element(by.id('btnSaveSystem'));
    cancelSystemButton = browser.element(by.id('btnCancelSystem'));

    beginTakeoffButton = browser.element(by.id('btnBeginTakeoff'));

    removeThisSystemButton = browser.element(by.id('btnRemoveSystemTop'));
    removeButtonOnRemoveSystemPopUpDialogue = browser.element(by.cssContainingText('span.dx-button-text','Remove'));

    addedSystemsList = browser.element(by.id('main-content')).element(by.tagName('mep-picklist')).element(by.tagName('mep-systemhostlist')).element(by.tagName('dx-list'));
    allAddedSystems = this.addedSystemsList.all(by.css('div[class^="dx-item dx-list-item"]'));
    selectedSystem = this.addedSystemsList.all(by.css('div[class^="dx-item dx-list-item dx-list-item-selected"]')).first();
    selectedSystemNameHolder = this.selectedSystem.element(by.css('div[class="system-select-holder"]'));
    inputBoxOfSelectedSystem = this.selectedSystem.element(by.tagName('dx-text-box')).element(by.tagName('input'));
    allItemListsInSelectedSystem = this.selectedSystem.element(by.tagName('mep-system-update')).element(by.css('div[class^="edit-body"]')).element(by.css('div[class="multi-col-container"]')).all(by.tagName('mep-picklistedit'));

    newItemListBox = this.selectedSystem.element(by.tagName('mep-system-update')).element(by.css('div[class^="edit-body"]')).element(by.css('div[class="multi-col-container"]')).all(by.tagName('mep-picklistedit')).last();
    itemListSelector = this.newItemListBox.element(by.id('materialSelector'));
    itemListDropDownList = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]'));
    allItemListOptions = this.itemListDropDownList.all(by.css('[class^="dx-item dx-list-item"]'));

    addItemListButton = browser.element(by.id('btnAddMaterialNew'));
    getRequiredSystem(systemName): ElementFinder { return browser.element(by.cssContainingText('.system-select-name', '' + systemName)) }
    getRequiredSavedSystem(systemName): ElementFinder { return browser.element(by.cssContainingText('.static-estimate-name', ' ' + systemName)); }

    async getAllItemListsDescriptions(systemName: string): Promise<string[]> {
        const itemListsDescriptions = [];

        const allItemLists = await this.allAddedSystems.filter(async (systems) => {
            const addedSystemName = await systems.element(by.className('static-estimate-name')).getText();
            return addedSystemName === systemName;
        }).first().all(by.css('div[class^="material-element"]'));

        for (let i = 0; i < allItemLists.length; i++) {
            const itemListDescription = await allItemLists[i].getText();
            itemListsDescriptions.push(itemListDescription)
        }

        return itemListsDescriptions;
    }

    async getItemListDescriptionInEditMode(itemListNumber: number): Promise<string> {
        return await this.allItemListsInSelectedSystem.get(itemListNumber).element(by.id('materialSelector')).element(by.css('div[class^="dx-dropdowneditor-input-wrapper"]')).all(by.tagName('input')).last().getAttribute('value');
    }

    async getRequiredItemListInEditMode(requiredItemList: ItemLists): Promise<string> {
        return await this.allItemListsInSelectedSystem.filter(async (itemLists)=>{
            const itemListDescription = await itemLists.element(by.id('materialSelector')).element(by.css('div[class^="dx-dropdowneditor-input-wrapper"]')).all(by.tagName('input')).last().getAttribute('value');
            return itemListDescription === requiredItemList;
        }).first();
    }

    async clickDeleteItemListButton(itemListNumber: number): Promise<void> {
        await this.allItemListsInSelectedSystem.get(itemListNumber).element(by.css('button[class="material-remove"]')).click();
    }

    async getNumberOfItemsInSelectedSystem(): Promise<number> {
        return await this.allItemListsInSelectedSystem.count();
    }

    async clickRemoveSystemButton(): Promise<void> {
        await this.removeThisSystemButton.click();
        await browserWaitUntilElementIsClickable
    }

    async isRemoveThisSystemButtonClickable(): Promise<boolean> {
        return await this.removeThisSystemButton.isEnabled().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }

    async clickAddItemListButton(): Promise<void> {
        await this.addItemListButton.click();
    }

    async clickItemListSelector(): Promise<void> {
        await this.itemListSelector.click();
        await browserWaitUntilVisibilityOf(this.itemListDropDownList, 120000);
    }

    async selectItemList(itemList: ItemLists): Promise<void> {
        await this.allItemListOptions.filter(async (itemListOption) => {
            const itemListDescription = await itemListOption.getText();
            return itemListDescription === itemList;
        }).first().click();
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
        await this.allAddedSystems.filter(async (systems) => {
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

    async isEditedSystemDisplayed(systemName: string): Promise<boolean> {
        return await this.getRequiredSavedSystem(systemName).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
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