import { element, by } from 'protractor';
import { Common } from '../utils/common.util';
import { MyGlobals } from '../../globals';
import { WBSCreationWizard } from '../pageObjects/wbsCreationWizardPage';

const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');

const wbsCreationWizard = new WBSCreationWizard();
const common = new Common();

export class SystemLevelTables {
    systemLevelTableHeader = element(by.id("system-level-tables-title-bar"));
    newTableButton = element(by.id("system-new-tableButton"));
    newTableDropDownList = element(by.className("dropdown-menu dropdown-list dropdown-menu-right show"));
    newTableDropDownListItems = element.all(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'] li a"));
    systemTableScrollBar = element(by.css("div[class='scroll-box']"));
    systemTableColumn1 = element(by.id("name"));
    systemTableColumn2 = element(by.id("owner"));
    systemTableColumn3 = element(by.id("last modified"));
    systemTableColumn4 = element(by.id("status"));
    systemLevelTableRows = element.all(by.css("div[class='scroll-box'] div[class='row'] div[class='col-4']"));
    tableRow1 = element(by.id("Cost Types"));
    costTypeTableSubmenu = element.all(by.css("div[class='col-4 name']")).first();
    wbsTableSubmenu = element.all(by.id("table-name-wbs"));
    tableRow2 = element(by.id("Work Breakdown Structures (WBS)"));
    tableRow3 = element(by.id("Units"));
    tableRow4 = element(by.id("not-in-scope-Formulas"));
    tableRow5 = element(by.id("not-in-scope-Labor Definition & Rates"));
    tableRow6 = element(by.id("not-in-scope-Equipment Definition & Rates"));
    tableRow7 = element(by.id("not-in-scope-Markups,Taxes & Bonds"));
    tableRow8 = element(by.id("not-in-scope-Subs & Suppliers Rates"));
    expandCollapseIcon = element.all(by.css("div[id='grid-icon-buttonSvg'] div i"))
    wbsTableNames = element.all(by.id("table-name-wbs"));
    wbsStatus = element.all(by.css("div[class='align-items-center']:nth-child(2) div[class='col-2 status']"));
    wbsLastModified = element.all(by.css("div[class='align-items-center']:nth-child(2) div[class='col-3 date']"));
    wbsOwner = element.all(by.css("div[class='align-items-center']:nth-child(2) div[class='col-2 owner']"));
    wbsRowsSystemLevelTable = element.all(by.css("div[class='align-items-center']:nth-child(2) div[class='row menuItems'] div[class='col-4 name']:nth-child(1)"));
    wbsMoreButton = element.all(by.css("div[class='align-items-center']:nth-child(2) div[class='col-1 more-menu']"));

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

    //Method to verify disabled table group headers
    verifyDisabledTableGroupHeaders(groupHeader, opacityValue): void {
        groupHeader.getCssValue("opacity").then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toBe(opacityValue);
        })
    }

    //Method to verify the UI components of system level table
    verifyTheUXOfsystemLevelTableComponents(): void {
        this.verifyUXOfSystemLevelTableColumn(this.systemLevelTableHeader, jsonSystemLevelTable.systemLevelTableComponents.SLTSectionHeader);
        this.verifyUXOfSystemLevelTableColumn(this.systemTableColumn1, jsonSystemLevelTable.systemLevelTableComponents.columnName);
        this.verifyUXOfSystemLevelTableColumn(this.systemTableColumn2, jsonSystemLevelTable.systemLevelTableComponents.columnOwner);
        this.verifyUXOfSystemLevelTableColumn(this.systemTableColumn3, jsonSystemLevelTable.systemLevelTableComponents.columnModified);
        this.verifyUXOfSystemLevelTableColumn(this.systemTableColumn4, jsonSystemLevelTable.systemLevelTableComponents.columnStatus);
        this.verifyUXOfSystemLevelTableRow(this.tableRow1, this.expandCollapseIcon.first(), jsonSystemLevelTable.systemLevelTableComponents.tableMenu1);
        this.verifyUXOfSystemLevelTableRow(this.tableRow2, this.expandCollapseIcon.get(1), jsonSystemLevelTable.systemLevelTableComponents.tableMenu2);
        this.verifyUXOfSystemLevelTableRow(this.tableRow3, this.expandCollapseIcon.get(2), jsonSystemLevelTable.systemLevelTableComponents.tableMenu3);
    }

    //Method to make sure that the option is disabled and grayed out
    ensureOptionIsDisabled(listItems): void {
        this.newTableButton.click().then(() => {
            expect(listItems.getAttribute("ng-reflect-ng-class")).toBe("disabled");
            common.retrieveColor(listItems, "color", jsonSystemLevelTable.colourCodeRgb.greyedOutListItem, jsonSystemLevelTable.colourCodeRgba.greyedOutListItem);
            expect(listItems.getCssValue("cursor")).toBe(jsonSystemLevelTable.cssAttributeValue.cursor);
        }).then(() => {
            this.newTableButton.click();
        })
    }

    //Method to retrieve string
    retrieveString(ele, expectedString): any {
        ele.getText().then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toBe(expectedString);
        })
    }

    //Method to create a wbs with retreving the wbs name
    retrieveWBSNameBeforeCreation(): any {
        wbsCreationWizard.nextButton.click();
        common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 50)
        wbsCreationWizard.wbsNameInputText.sendKeys(common.fnRandomChar());
        wbsCreationWizard.wbsNameInputText.getAttribute("ng-reflect-model").then((txt) => {
            MyGlobals.newlyCreatedWBSName = txt;
        })
        wbsCreationWizard.createButton.click();
    }




}