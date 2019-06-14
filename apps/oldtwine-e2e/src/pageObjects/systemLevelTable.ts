import { element, by } from 'protractor';
import { AdminDashboard } from './adminDashboardPage';
import { NavigationHelper } from '../utils/navigationHelper.util';

const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');

const adminDashboard = new AdminDashboard();
const navigationHelper = new NavigationHelper();

export class SystemLevelTables {

    librariesIconLeftPanelMenu = element(by.css("app-root > div > div:nth-child(2) > div > nav-menu > div > div > div:nth-child(4) > a > mat-icon"));
    librariesBarLeftPanelMenu = element(by.css("div[class='flexRowStatic nav-item nav-item-selected']"));
    costLibrariesPageHeader = element(by.css("span[title='COST LIBRARIES & SYSTEM-LEVEL TABLES']"));
    systemTableHeader = element(by.id("system-level-tables-title-bar"));
    newTableButton = element(by.id("system-new-tableButton"));
    systemTableScrollBar = element(by.css("div[class='system-level-table-scrollbar']"));
    systemTableColumn1 = element(by.id("name"));
    systemTableColumn2 = element(by.id("owner"));
    systemTableColumn3 = element(by.id("last modified"));
    systemTableColumn4 = element(by.id("status"));
    systemLevelTableRows = element.all(by.css("div[class='align-items-center']"));
    tableRow1Submenu = element.all(by.css("div[class='col-4']")).get(2);
    costTypesCrumb = element(by.css("a[class='crumb-title']"));
    costTypesHeader = element(by.css("span[class='text-title']"));
    tableRow1 = element(by.id("Cost Types"));
    tableRow1GridIcon = element.all(by.id("grid-icon-button")).get(0);
    tableRow2 = element(by.id("Work Breakdown Structures (WBS)"));
    tableRow2GridIcon = element.all(by.id("grid-icon-button")).get(1);
    tableRow3 = element(by.id("Units"));
    tableRow3GridIcon = element.all(by.id("grid-icon-button")).get(2);
    tableRow4 = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > hcworkspace-libraries > div > div.container > hcworkspace-systemlevel-tables > div > div.system-level-table-scrollbar > div:nth-child(4) > div"));
    tableRow4GridIcon = element.all(by.id("grid-icon-button")).get(3);
    tableRow5 = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > hcworkspace-libraries > div > div.container > hcworkspace-systemlevel-tables > div > div.system-level-table-scrollbar > div:nth-child(5) > div"));
    tableRow5GridIcon = element.all(by.id("grid-icon-button")).get(4);
    tableRow6 = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > hcworkspace-libraries > div > div.container > hcworkspace-systemlevel-tables > div > div.system-level-table-scrollbar > div:nth-child(6) > div"));
    tableRow6GridIcon = element.all(by.id("grid-icon-button")).get(5);
    tableRow7 = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > hcworkspace-libraries > div > div.container > hcworkspace-systemlevel-tables > div > div.system-level-table-scrollbar > div:nth-child(7) > div"));
    tableRow7GridIcon = element.all(by.id("grid-icon-button")).get(6);
    tableRow8 = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > hcworkspace-libraries > div > div.container > hcworkspace-systemlevel-tables > div > div.system-level-table-scrollbar > div:nth-child(8) > div"));
    tableRow8GridIcon = element.all(by.id("grid-icon-button")).get(7);


    //Method to navigate to cost library landing page and verify the UX of Libraries menu item
    costLibrariesPageNavigation(): void {
        navigationHelper.navigateToCostLibrariesPage();
        adminDashboard.verifyMenuIconColourInSelectedUnselectedState(this.librariesIconLeftPanelMenu, jsonSystemLevelTable.iconButtonColour.changedColourIcon);
        adminDashboard.verifySelectedMenuItemBorderColour(this.librariesBarLeftPanelMenu, jsonSystemLevelTable.iconButtonColour.panelBorderColour);
    }

    //Method to verify the UX of system level table rows
    verifyUXOfSystemLevelTableRow(rowItem, expectedRowText, rowItemIcon, ): void {
        expect(rowItem.isDisplayed()).toBeTruthy();
        expect(rowItem.getText()).toBe(expectedRowText);
        expect(rowItemIcon.isDisplayed()).toBeTruthy();
    }

    //Method to verify the UX of system level table columns
    verifyUXOfSystemLevelTableColumn(columnItem, expectedColumnText): void {
        expect(columnItem.isDisplayed()).toBeTruthy();
        expect(columnItem.getText()).toBe(expectedColumnText);
    }

    //Method to verify disabled table group headers
    verifyDisabledTableGroupHeaders(groupHeader, opacityValue): void {
        expect(groupHeader.isDisplayed()).toBeTruthy();
        expect(groupHeader.getCssValue("opacity")).toBe(opacityValue);
    }

    //Method to verify the UI components of system level table
    systemLevelTableComponents(): void {
        this.verifyUXOfSystemLevelTableColumn(this.systemTableHeader, jsonSystemLevelTable.systemLevelTableComponents.sectionHeader2);
        this.verifyUXOfSystemLevelTableColumn(this.systemTableColumn1, jsonSystemLevelTable.systemLevelTableComponents.columnName);
        this.verifyUXOfSystemLevelTableColumn(this.systemTableColumn2, jsonSystemLevelTable.systemLevelTableComponents.columnOwner);
        this.verifyUXOfSystemLevelTableColumn(this.systemTableColumn3, jsonSystemLevelTable.systemLevelTableComponents.columnModified);
        this.verifyUXOfSystemLevelTableColumn(this.systemTableColumn4, jsonSystemLevelTable.systemLevelTableComponents.columnStatus);
        this.verifyUXOfSystemLevelTableRow(this.tableRow1, jsonSystemLevelTable.systemLevelTableComponents.tableMenu1, this.tableRow1GridIcon);
        this.verifyUXOfSystemLevelTableRow(this.tableRow2, jsonSystemLevelTable.systemLevelTableComponents.tableMenu2, this.tableRow2GridIcon);
        this.verifyUXOfSystemLevelTableRow(this.tableRow3, jsonSystemLevelTable.systemLevelTableComponents.tableMenu3, this.tableRow3GridIcon);
        // this.verifyUXOfSystemLevelTableRow(this.tableRow4, jsonSystemLevelTable.systemLevelTableComponents.tableMenu4, this.tableRow4GridIcon);
        // this.verifyUXOfSystemLevelTableRow(this.tableRow5, jsonSystemLevelTable.systemLevelTableComponents.tableMenu5, this.tableRow5GridIcon);
        // this.verifyUXOfSystemLevelTableRow(this.tableRow6, jsonSystemLevelTable.systemLevelTableComponents.tableMenu6, this.tableRow6GridIcon);
        // this.verifyUXOfSystemLevelTableRow(this.tableRow7, jsonSystemLevelTable.systemLevelTableComponents.tableMenu7, this.tableRow7GridIcon);
        // this.verifyUXOfSystemLevelTableRow(this.tableRow8, jsonSystemLevelTable.systemLevelTableComponents.tableMenu8, this.tableRow8GridIcon);
    }
}