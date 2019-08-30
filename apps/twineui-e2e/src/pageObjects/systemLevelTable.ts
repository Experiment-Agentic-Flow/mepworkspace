import { element, by, browser } from 'protractor';
import { MyGlobals } from "../../../../apps/twineui-e2e/globals";
import { AdminDashboard } from './adminDashboardPage';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { Common } from '../utils/common.util';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';

const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');

const adminDashboard = new AdminDashboard();
const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();

export class SystemLevelTables {
    systemLevelTableHeader = element(by.id("system-level-tables-title-bar"));
    newTableButton = element(by.id("system-new-tableButton"));
    newTableDropDownList = element(by.className("dropdown-menu dropdown-list dropdown-menu-right show"));
    newTableDropDownListItems = element.all(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'] li a"));
    systemTableScrollBar = element(by.css("div[class='system-level-table-scrollbar']"));
    systemTableColumn1 = element(by.id("name"));
    systemTableColumn2 = element(by.id("owner"));
    systemTableColumn3 = element(by.id("last modified"));
    systemTableColumn4 = element(by.id("status"));
    systemLevelTableRows = element.all(by.css("div[class='align-items-center']"));
    tableRow1 = element(by.id("Cost Types"));
    tableRow1Submenu = element.all(by.css("div[class='col-4']")).get(2);
    tableRow2 = element(by.id("Work Breakdown Structures (WBS)"));
    tableRow3 = element(by.id("Units"));
    tableRow4 = element(by.id("not-in-scope-Formulas"));
    tableRow5 = element(by.id("not-in-scope-Labor Definition & Rates"));
    tableRow6 = element(by.id("not-in-scope-Equipment Definition & Rates"));
    tableRow7 = element(by.id("not-in-scope-Markups,Taxes & Bonds"));
    tableRow8 = element(by.id("not-in-scope-Subs & Suppliers Rates"));
    expandCollapseIcon = element.all(by.css("div[id='grid-icon-buttonSvg'] div i"))
    wbsTableNames = element.all(by.id("table-name-wbs"));

    //Method to verify the UX of system level table rows
    verifyUXOfSystemLevelTableRow(rowItem, rowItemIcon, expectedRowText): void {
        expect(rowItem.getText()).toBe(expectedRowText);
        expect(rowItemIcon.isDisplayed()).toBeTruthy();
    }

    //Method to verify the UX of system level table columns
    verifyUXOfSystemLevelTableColumn(columnItem, expectedColumnText): void {
        expect(columnItem.getText()).toBe(expectedColumnText);
    }

    //Method to verify disabled table group headers
    verifyDisabledTableGroupHeaders(groupHeader, opacityValue): void {
        expect(groupHeader.getCssValue("opacity")).toBe(opacityValue);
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
        // this.verifyUXOfSystemLevelTableRow(this.tableRow4, this.expandCollapseIcon.get(3), jsonSystemLevelTable.systemLevelTableComponents.tableMenu4);
        // this.verifyUXOfSystemLevelTableRow(this.tableRow5, this.expandCollapseIcon.get(4), jsonSystemLevelTable.systemLevelTableComponents.tableMenu5);
        // this.verifyUXOfSystemLevelTableRow(this.tableRow6, this.expandCollapseIcon.get(5), jsonSystemLevelTable.systemLevelTableComponents.tableMenu6);
        // this.verifyUXOfSystemLevelTableRow(this.tableRow7, this.expandCollapseIcon.get(6), jsonSystemLevelTable.systemLevelTableComponents.tableMenu7);
        // this.verifyUXOfSystemLevelTableRow(this.tableRow8, this.expandCollapseIcon.get(7), jsonSystemLevelTable.systemLevelTableComponents.tableMenu8);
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

    //Method to retrive list of WBS tables displayed under WBS section of system level tables
    async retrieveListOfAvailableWBSTables(): Promise<any> {
        const arr = [];
        await this.wbsTableNames.each((wbsTableName) => {
            common.mouseMove(wbsTableName);
            // browser.executeScript('var ele = document.getElementsByClassName("col-4 name").length; ele.scrollIntoView();');
            wbsTableName.getText().then((name) => {
                const wbsNames = name.toUpperCase();
                arr.push(wbsNames);
                MyGlobals.availableWBSTablesList = arr.sort();
            })
        }).then(() => {
            console.log("Available: " + MyGlobals.availableWBSTablesList)
        })
        return MyGlobals.availableWBSTablesList;
    }
}