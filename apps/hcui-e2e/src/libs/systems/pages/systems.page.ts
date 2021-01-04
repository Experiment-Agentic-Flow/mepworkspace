import { browser, by, ElementFinder, ElementArrayFinder } from "protractor";
import { browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf, browserWaitUntilUrlIs, browserWaitUntilInvisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { AssignSchedulePanePage } from "./assign-schedule-items-pane.page";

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

    nextSystemsButton = browser.element(by.id('btnNextSystems'));

    selectSystemInputBox = browser.element(by.id('systemSelect')).element(by.css('div[class="ng-select-container"]')).element(by.css('div[class="ng-input"]')).element(by.tagName('input'));
    addSystemLink = browser.element(by.cssContainingText('span.ng-tag-label', 'Add system'));
    addItemListButton = browser.element(by.id('btnAddMaterialNew'));

    removeThisSystemButton = browser.element(by.id('btnRemoveSystemTop'));
    removeButtonOnRemoveSystemPopUpDialogue = browser.element(by.cssContainingText('span.dx-button-text', 'Remove'));

    //addedSystemsList = browser.element(by.id('main-content')).element(by.tagName('mep-picklist')).element(by.tagName('mep-systemhostlist')).element(by.tagName('dx-list'));
    addedSystemsList = browser.element(by.id('systemsList')).element(by.tagName('mep-systemhostlist')).element(by.tagName('dx-list'));
    allAddedSystems = this.addedSystemsList.all(by.css('div[class^="dx-item dx-list-item"]'));
    selectedSystem = this.addedSystemsList.all(by.css('div[class^="dx-item dx-list-item dx-list-item-selected"]')).first();
    selectedSystemNameHolder = this.selectedSystem.element(by.css('div[class="system-select-holder"]'));
    inputBoxOfSelectedSystem = this.selectedSystem.element(by.tagName('dx-text-box')).element(by.tagName('input'));
    allItemListsInSelectedSystem = this.selectedSystem.element(by.tagName('mep-system-update')).element(by.css('div[class^="edit-body"]')).element(by.css('div[class="multi-col-container"]')).all(by.tagName('mep-picklistedit'));

    allSystemsListToAssignScheduleItem = browser.element(by.id('systemsList')).element(by.tagName('mep-systemhostlist')).element(by.tagName('dx-list'));
    allSystemsToAssignScheduleItem = this.allSystemsListToAssignScheduleItem.all(by.css('div[class^="dx-item dx-list-item"]'));
    allScheduleItemsAvailableForEdit = this.selectedSystem.element(by.tagName('mep-system-update')).element(by.css('div[class^="edit-body"]')).element(by.css('div[class="schedule-items-edit-list"]')).element(by.css('[class="multi-col-container"]')).all(by.css('[class="schedule-item-edit"]'))

    newItemListBox = this.selectedSystem.element(by.tagName('mep-system-update')).element(by.css('div[class^="edit-body"]')).element(by.css('div[class="multi-col-container"]')).all(by.tagName('mep-picklistedit')).last();
    itemListDropDownBox = this.newItemListBox.element(by.id('materialSelector'));
    itemListDropDownBoxForCustomSystem = browser.element(by.id('materialSelector'));
    itemListDropDownList = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]')); 
    selectSystemsText = browser.element(by.id('txtSystemPicklists'));
    selectSystemDropDown = browser.element(by.id('systemSelect'));
    systemDropdownPanel = browser.element(by.css('.ng-dropdown-panel-items'));
    noSystemsText = browser.element(by.id('no-systems-txt'));

    getRequiredItemList(itemList: ItemLists): ElementFinder { return this.itemListDropDownList.element(by.id('' + itemList)) }
    getRequiredSystem(systemName: string): ElementFinder { return browser.element(by.cssContainingText('.system-select-name', systemName)) }
    getRequiredSavedSystem(systemName: string): ElementFinder { return browser.element(by.cssContainingText('.static-estimate-name', ' ' + systemName)); }
    getAllSystemsNameElements() { return browser.element.all(by.css('[role="option"]')) };

    async getResuireedSystemForScheduleItems(systemName: string): Promise<ElementFinder> {
        return await this.allSystemsToAssignScheduleItem.filter(async (systems) => {
            const system = await systems.getText();
            return system.includes(systemName);
        }).first();
    }

    async getAllScheduleItemsAssignedToSystem(systemName: string): Promise<ElementArrayFinder> {
        const requiredSystem = await this.getResuireedSystemForScheduleItems(systemName);
        return await requiredSystem.element(by.tagName('mep-system-update')).element(by.css('div[class="read-only-view"]')).all(by.css('div[class="schedule-items-display"]')).last().all(by.css('div[class="material-element"]'));
    }

    async getScheduleItemNumberInAssignedSystem(systemName: string, scheduleItem: string): Promise<number> {
        const scheduleItems: string[] = [];

        const allScheduleItemsAssignedToASystem = await this.getAllScheduleItemsAssignedToSystem(systemName);
        for (let i = 0; i <= allScheduleItemsAssignedToASystem.length - 1; i++) {
            const scheduleItemName = await allScheduleItemsAssignedToASystem[i].getText();
            scheduleItems.push(scheduleItemName);
        }

        return scheduleItems.indexOf(scheduleItem);
    }

    async deleteScheduleList(scheduleNumber: number): Promise<void> {
        await this.allScheduleItemsAvailableForEdit.get(scheduleNumber).element(by.css('button[class="material-remove"]')).click();
    }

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

    async clickSystemToAddScheduleItem(systemName: string, allItemsSelected: boolean = false): Promise<void> {
        const assignScheduleItemsPanePage = new AssignSchedulePanePage();

        const requiredSystem = await this.getResuireedSystemForScheduleItems(systemName);
        await requiredSystem.element(by.tagName('mep-system-update')).element(by.css('div[class="drag-drop-accept"]')).element(by.css('div[class^="cdk-drop-list click-drag-area"]')).click();

        if (allItemsSelected === true) {
            await browserWaitUntilInvisibilityOf(assignScheduleItemsPanePage.assignSchedulePane, 120000);
        }
    }

    async  getItemListDescriptionInEditMode(itemListNumber: number): Promise<string> {
        return await this.allItemListsInSelectedSystem.get(itemListNumber).element(by.id('materialSelector')).element(by.css('div[class^="dx-dropdowneditor-input-wrapper"]')).all(by.tagName('input')).last().getAttribute('value');
    }

    async getRequiredItemListInEditMode(requiredItemList: ItemLists): Promise<string> {
        return await this.allItemListsInSelectedSystem.filter(async (itemLists) => {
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
        await browserWaitUntilVisibilityOf(this.removeButtonOnRemoveSystemPopUpDialogue, 12000)
    }

    async clickRemoveButtonOnRemoveSystemPopUpDialogue(systemName: string): Promise<void> {
        await this.removeButtonOnRemoveSystemPopUpDialogue.click();
        await browserWaitUntilInvisibilityOf(this.getRequiredSavedSystem(systemName), 120000);
    }

    async isRemoveThisSystemButtonDisplayed(): Promise<void> {
        await this.removeThisSystemButton.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isBeginTakeoffButtonEnabled(): Promise<void> {
        await this.beginTakeoffButton.isEnabled().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isRemoveThisSystemButtonClickable(): Promise<boolean> {
        return await this.removeThisSystemButton.isEnabled().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async clickAddItemListButton(): Promise<void> {
        await this.addItemListButton.click();
    }

    async clickItemListDropDownBoxForCustomSystem(): Promise<void> {
        await this.itemListDropDownBoxForCustomSystem.click();
        await browserWaitUntilVisibilityOf(this.itemListDropDownList, 120000);
    }

    async clickItemListDropDownBox(): Promise<void> {
        await this.itemListDropDownBox.click();
        await browserWaitUntilVisibilityOf(this.itemListDropDownList, 120000);
    }

    async selectItemList(itemList: ItemLists): Promise<void> {
        await browser.actions().mouseMove(this.getRequiredItemList(itemList)).perform();
        await this.getRequiredItemList(itemList).click();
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
        await browser.executeScript('arguments[0].scrollIntoView();',this.saveSystemButton);
        await browserWaitUntilElementIsClickable(this.saveSystemButton, 120000);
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

    async clickAddSystemButton(): Promise<void> {
        await this.addSystemButton.click();
    }

    async selectSystem(systemName: string): Promise<void> {
        await this.clickSelectSystemDropdown();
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

    async isSystemSavedAndDisplayed(systemName: string): Promise<boolean> {
        return await this.getRequiredSavedSystem(systemName).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async saveSystemAfterSelection(savedSystemName: string): Promise<void> {
        await this.saveSystemButton.click();
        await browserWaitUntilVisibilityOf(savedSystemName, 120000);
    }

    async enterNewCustomSystemName(systemName: string): Promise<void> {
        await this.selectSystemInputBox.sendKeys(systemName);
        await browserWaitUntilVisibilityOf(this.addSystemLink, 120000);
    }

    async clickAddSystemLink(): Promise<void> {
        await this.addSystemLink.click();
        await browserWaitUntilElementIsClickable(this.createNewSystemButton, 12000);
    }

    async getSelectSystemsText(): Promise<string> {
        return await this.selectSystemsText.getText();
    }

    async clickSelectSystemDropdown(): Promise<void> {
        await this.selectSystemDropDown.click();
        await browserWaitUntilVisibilityOf(this.systemDropdownPanel, 12000);
    }

    async getAllSystems(): Promise<string[]> {
        const systems = [];
        const allSystemNames = await this.getAllSystemsNameElements();
        const noOfSystems = allSystemNames.length;
        for (let systemNameIndexIndex = 0; systemNameIndexIndex < noOfSystems; systemNameIndexIndex++) {
            const sysName = await this.getAllSystemsNameElements().get(systemNameIndexIndex).getText();
            systems.push(sysName);
        }
        return systems;
    }

    async clickCancelSystemButton(): Promise<void> {
        await this.cancelSystemButton.click();
        await browserWaitUntilElementIsClickable(this.addSystemButton, 120000);
    }
    
    async isNoSystemTextDisplayed(): Promise<boolean> {
        return await this.noSystemsText.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }
}
