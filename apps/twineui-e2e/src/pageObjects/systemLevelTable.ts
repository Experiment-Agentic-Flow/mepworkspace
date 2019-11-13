import { element, by, browser } from 'protractor';
import { Common } from '../utils/common.util';
import { MyGlobals } from '../../../../apps/twineui-e2e/globals';
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { protractor } from 'protractor/built/ptor';

const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();

export class SystemLevelTables {
    systemLevelTableHeader = element(by.id("system-level-tables-title-bar"));
    newTableButton = element(by.id("system-new-tableButton"));
    newTableDropDownList = element(by.id("system-new-tableList"));
    newTableDropDownListItems = element.all(by.css("ul[id='system-new-tableList'] li a"));
    systemTableScrollBar = element(by.css("div[class='scroll-box']"));
    nameColumn = element(by.id("name"));
    ownerColumn = element(by.id("owner"));
    lastModifiedColumn = element(by.id("last modified"));
    statusColumn = element(by.id("status"));
    systemLevelTableRows = element.all(by.id("name + x.type"));
    // css("div[class='scroll-box'] div[class='align-items-center']"));
    costTypesRowHeader = element(by.id("Cost Types"));
    costTypeTableSubmenu = element(by.id("table-name-cost"));
    wbsRowHeader = element(by.id("Work Breakdown Structures (WBS)"));
    unitsRowHeader = element(by.id("Units"));
    unitsTableSubmenu = element(by.id("table-name-units"));
    formulasRowHeader = element(by.id("not-in-scope-Formulas"));
    laborDefinitionAndRatesRowHeader = element(by.id("not-in-scope-Labor Definition and Rates"));
    equipmentDefinitionAndRatesRowHeader = element(by.id("not-in-scope-Equipment Definition and Rates"));
    markupsTaxesAndBondsRowHeader = element(by.id("not-in-scope-Markups,Taxes and Bonds"));
    subsAndSuppliersRatesRowHeader = element(by.id("not-in-scope-Subs and Suppliers Rates"));
    expandCollapseIcon = element.all(by.css("i[id='grid-icon-button']"));
    wbsTableNames = element.all(by.css("div[id*='table-name-wbs']"));
    wbsStatus = element.all(by.id("status-indicator"));
    wbsLastModified = element.all(by.css("div[id*='last-modified-wbs']"));
    wbsOwner = element.all(by.css("div[id*='owner-name-wbs']"));
    wbsMoreButton = element.all(by.id("wbs-more-menuButton"));
    wbsMoreMenu = element.all(by.id("wbs-more-menuList"));
    wbsMoreMenuListItems = element.all(by.id("wbs-more-menuList")).last().all(by.css("li a"));
    // wbsMoreMenuTableSharingOption = element.all(by.css("ul[id='wbs-more-menuList'] li a[id*='bsdropdown-noroute-item']"))
    wbsMoreMenuTableSharingOption = element.all(by.css("a[id*='WBS Table Sharing']"));
    wbsMoreMenuTableDeleteOption = element.all(by.id("bsdropdown-noroute-item-Delete"));
    confirmationDialogBox = element(by.id("dialog-wbsTypeDeleteConfirmModal"));
    dialogBoxTitle = element(by.id("title-wbsTypeDeleteConfirmModal"));
    dialogBoxCantDelete = element(by.id("dialog-wbsTypeCantDeleteModal"));
    dialogBoxDescription = element(by.id("paragraphs-wbsTypeDeleteConfirmModal"));
    typeDeleteLabel = element(by.id("label-wbsTypeDeleteConfirmModal"));
    deleteButton = element(by.id("ok-wbsTypeDeleteConfirmModalButton"));
    cancelButton = element(by.id("cancel-wbsTypeDeleteConfirmModalButton"));
    deleteInputText = element(by.id("logic-wbsTypeDeleteConfirmModal"));
    cannotDeletemodal = element(by.id("dialog-wbsTypeCantDeleteModal"));
    cannotDeletemodalHeader = element(by.id("title-wbsTypeCantDeleteModal"));
    cannotDeletemodalDescription = element(by.id("paragraphs-wbsTypeCantDeleteModal"));
    cannotDeletemodalOkButton = element(by.id("ok-wbsTypeCantDeleteModalButton"));
    onlineWBS = element.all(by.css("div[class='online-indicator']"));
    wbsTableRows = element.all(by.xpath("//div[@class='row system-table-row']"));
    // wbsTableStatusIndicator = element.all(by.css("div[class='col-auto status'] div"));


    //Method to verify the UX of system level table rows
    verifyUXOfSystemLevelTableRow(rowItem, rowItemIcon, expectedRowText): void {
        rowItem.getText().then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toBe(expectedRowText);
            expect(rowItemIcon.isDisplayed()).toBeTruthy();
        })
    }

    //Method to verify the UX of system level table columns
    verifyUXOfSystemLevelTableColumn(columnItem, expectedColumnText): void {
        columnItem.getText().then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toBe(expectedColumnText);
        })
    }

    //Method to verify the UI components of system level table
    verifyTheUXOfsystemLevelTableComponents(): void {
        this.verifyUXOfSystemLevelTableColumn(this.systemLevelTableHeader, jsonSystemLevelTable.systemLevelTableComponents.SLTSectionHeader);
        this.verifyUXOfSystemLevelTableColumn(this.nameColumn, jsonSystemLevelTable.systemLevelTableComponents.columnName);
        this.verifyUXOfSystemLevelTableColumn(this.ownerColumn, jsonSystemLevelTable.systemLevelTableComponents.columnOwner);
        this.verifyUXOfSystemLevelTableColumn(this.lastModifiedColumn, jsonSystemLevelTable.systemLevelTableComponents.columnModified);
        this.verifyUXOfSystemLevelTableColumn(this.statusColumn, jsonSystemLevelTable.systemLevelTableComponents.columnStatus);
        this.verifyUXOfSystemLevelTableRow(this.costTypesRowHeader, this.expandCollapseIcon.first(), jsonSystemLevelTable.systemLevelTableComponents.costTypesText);
        this.verifyUXOfSystemLevelTableRow(this.wbsRowHeader, this.expandCollapseIcon.get(1), jsonSystemLevelTable.systemLevelTableComponents.wBSText);
        this.verifyUXOfSystemLevelTableRow(this.unitsRowHeader, this.expandCollapseIcon.get(2), jsonSystemLevelTable.systemLevelTableComponents.unitsText);
    }

    //Method to make sure that the option is disabled and grayed out
    ensureOptionIsDisabled(listItems): void {
        this.newTableButton.click().then(() => {
            expect(listItems.getAttribute("ng-reflect-ng-class")).toBe("disabled");
            common.retrieveColor(listItems, "color", jsonSystemLevelTable.colourCodeRgb.greyedOutListItem, jsonSystemLevelTable.colourCodeRgba.greyedOutListItem);
        }).then(() => {
            this.newTableButton.click();
        })
    }

    //Method to retrieve string using gettext
    retrieveString(ele, expectedString): any {
        ele.getText().then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toContain(expectedString);
        })
    }

    //Method to retrive list of WBS tables displayed under WBS section of system level tables
    async retrieveListOfOnlineWBSTables(): Promise<any> {
        await this.wbsTableRows.each((wbsTableRow) => {
            // common.mouseMove(wbsTableRow);
            const respectiveTableName = element.all(by.xpath("//div[@class='col-auto status']/child::div[@class='online-indicator']/ancestor::div[@class='col-auto status']//parent::div[@class='row']/child::div[1]"));
            wbsTableRow.element(by.css("div[class='col-auto status'] div")).getAttribute('class').then((wbsStatus) => {
                if (wbsStatus === 'online-indicator') {
                    respectiveTableName.get(0).getText().then((onlineWBS1) => {
                        if (onlineWBS1 !== MyGlobals.availableWBSTablesList[0]) {
                            console.log(onlineWBS1)
                            MyGlobals.availableWBSTablesList.push(onlineWBS1);
                            console.log("Online 1: " + MyGlobals.availableWBSTablesList)
                        }
                        else {
                            respectiveTableName.get(1).getText().then((onlineWBS2) => {
                                console.log(onlineWBS2)
                                MyGlobals.availableWBSTablesList.push(onlineWBS2);
                                console.log("Online 2: " + MyGlobals.availableWBSTablesList)
                            });
                        }
                    })
                }
            });
        });
        MyGlobals.availableWBSTablesList.sort();
        console.log("Overall array: " + MyGlobals.availableWBSTablesList);
        return MyGlobals.availableWBSTablesList;
    }

    //Method to retrieve WBS count before creation of new WBS
    async retrieveWBSTileCountBeforeCreationDeletion(): Promise<number> {
        await common.retrieveCount(this.wbsTableNames);
        MyGlobals.wbsTileCountBeforeCreationDeletion = MyGlobals.retrievedCount;
        return MyGlobals.wbsTileCountBeforeCreationDeletion;
    }

    //Method to retrieve WBS count after creation of new WBS
    async retrieveWBSTileCountAfterCreationDeletion(): Promise<number> {
        await common.retrieveCount(this.wbsTableNames);
        MyGlobals.wbsTileCountAfterCreationDeletion = MyGlobals.retrievedCount;
        return MyGlobals.wbsTileCountAfterCreationDeletion;
    }


    //Method to delete all the existing cost llibraries
    deleteExistingWbs(): any {
        this.wbsTableNames.count().then((tileCount) => {
            if (tileCount > 0) {
                for (let i = tileCount; i > 0; i--) {
                    common.pageScrollBottom();
                    common.mouseMove(this.wbsMoreButton.get(0));
                    this.wbsMoreButton.get(0).click().then(() => {
                        this.wbsMoreMenuTableDeleteOption.first().click();
                        browser.driver.switchTo().activeElement().sendKeys(jsonSystemLevelTable.inputText.Delete);
                        this.deleteButton.click();
                        browser.sleep(5000);
                    })
                }
            }
        });
    }

    //Method to delete an associated WBS
    deleteAssociatedWBS(): any {
        this.wbsMoreButton.first().click();
        this.wbsMoreMenuTableDeleteOption.first().click().then(() => {
            browser.driver.switchTo().activeElement().sendKeys(jsonSystemLevelTable.inputText.Delete);
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
            browserWaitHelper.waitForElement(this.cannotDeletemodal);
        })
        expect(this.cannotDeletemodal.isDisplayed()).toBeTruthy();
        expect(this.cannotDeletemodalHeader.getText()).toBe(jsonSystemLevelTable.confirmationDialogBox.expectedcannotDeleteModalHeaderText);
        expect(this.cannotDeletemodalDescription.getText()).toBe(jsonSystemLevelTable.confirmationDialogBox.expectedcannotDeleteModalDescription);
        expect(this.cannotDeletemodalOkButton.isEnabled()).toBeTruthy();
        browser.driver.switchTo().activeElement().click();
    }

    //Method to turn on multiple WBS Tables
    turnOnMultipleWBSTables(): void {
        common.pageScrollBottom();
        this.expandCollapseIcon.get(1).click();
        this.wbsMoreButton.last().click();
        this.wbsMoreMenuTableSharingOption.last().click().then(() => {
            browser.sleep(2000);
            this.wbsMoreButton.get(2).click();
            this.wbsMoreMenuTableSharingOption.get(2).click();
        })
    }

    //Method to push a duplicate WBS name into a global variable
    pushDuplicateWBSNameIntoAGlobalVariable(): any {
        this.expandCollapseIcon.get(1).click();
        this.wbsTableNames.first().getText().then((wbsName) => {
            MyGlobals.duplicateWBSName = wbsName;
            return MyGlobals.duplicateWBSName;
        });
    }
}