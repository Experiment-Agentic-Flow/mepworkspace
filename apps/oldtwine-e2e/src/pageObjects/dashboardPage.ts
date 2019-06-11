import { element, by } from "protractor";
import { Common } from '../utils/common.util';
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";

const common = new Common();
const jsonDashboard = require('../testData/dashboardData.json')

export class DashboardPage {
    dashboardHeader = element(by.id("title-header-text"));
    userProfileIcon = element(by.tagName("user-icon"));
    userProfileDropDown = element(by.css("div[class='dropdown-menu dropdown-menu-right show']"));
    adminLink = element(by.linkText("Admin"));
    dashboardLink = element(by.id("navmenu-dashboard"));
    librariesLink = element(by.linkText("Libraries"));
    projectsLink = element(by.id("navmenu-projects"));
    reportingLink = element(by.id("navmenu-reporting"));
    costHistoryLink = element(by.id("navmenu-costhistory"));
    activityLink = element(by.id("navmenu-activity"));
    settingsLink = element(by.id("navmenu-settings"));

    ///////////////////////Quick Access Menu///////////////
    dropdownmenu = element(by.css("div [class='dropdown-toggle flexColumnContainer text-button primary-button']"));
    dropdownoptions = element(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show']"));
    dropdownitems = element.all(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'] li a"));
    project = element(by.id("bsdropdown-route-item-Project"));
    estimate = element(by.id("bsdropdown-route-item-Estimate"));

    ///////////////////////   Most Recent Items   ///////////////
    mostRecentsTableHeader = element(by.css("div[class='heading']"));
    nameColumnHeader = element(by.css("div[id='column-header-name']"));
    dateColumnHeader = element(by.css("div[id='column-header-date']"));
    locationColumnHeader = element(by.css("div[id='column-header-location']"));
    ownerColumnHeader = element(by.css("div[id='column-header-owner']"));
    lastModifiedColumnHeader = element(by.css("div[id='column-header-modified']"));
    sortingIconDefaultPosition = element(by.css("#column-header-modified > mat-icon"));
    nameList = element.all(by.css("table > tbody > tr > td:nth-child(2)"));
    dateList = element.all(by.css("table > tbody > tr > td:nth-child(3)"));
    locationList = element.all(by.css("table > tbody > tr > td:nth-child(4)"));
    ownerList = element.all(by.css("table > tbody > tr > td:nth-child(5)"))
    lastModifiedList = element.all(by.css("table > tbody > tr > td:nth-child(6)"));
    tableFirstRowName = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > dashboard > div > div > div.dashboards > div.dashboard-main-panel > div:nth-child(2) > table > tbody > tr:nth-child(2) > td.font-style"));
    tableSecondRowName = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > dashboard > div > div > div.dashboards > div.dashboard-main-panel > div:nth-child(2) > table > tbody > tr:nth-child(3) > td.font-style"));
    tableThirdRowName = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > dashboard > div > div > div.dashboards > div.dashboard-main-panel > div:nth-child(2) > table > tbody > tr:nth-child(4) > td.font-style"));
    tableFourthRowName = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > dashboard > div > div > div.dashboards > div.dashboard-main-panel > div:nth-child(2) > table > tbody > tr:nth-child(5) > td.font-style"));

    //Method to verify the UI components of most recent items table
    mostRecentItemsTableComponents(): void {
        common.verifyUXOfTableColumns(this.mostRecentsTableHeader, jsonDashboard.mostRecentsTableComponents.tableHeader);
        common.verifyUXOfTableColumns(this.nameColumnHeader, jsonDashboard.mostRecentsTableComponents.columnName);
        common.verifyUXOfTableColumns(this.dateColumnHeader, jsonDashboard.mostRecentsTableComponents.columnDate);
        common.verifyUXOfTableColumns(this.locationColumnHeader, jsonDashboard.mostRecentsTableComponents.columnLocation);
        common.verifyUXOfTableColumns(this.ownerColumnHeader, jsonDashboard.mostRecentsTableComponents.columnOwner);
        common.verifyUXOfTableColumns(this.lastModifiedColumnHeader, jsonDashboard.mostRecentsTableComponents.columnModified);

    }

    //Method to retrieve the list of most recent items
    async retrieveMostRecentItems(): Promise<any> {
        const array = [];
        await this.nameList.each((item) => {
            item.getText().then((retrievedText) => {
                array.push(retrievedText)
                MyGlobals.mostRecentItemsList = array;
            })
        })
        return MyGlobals.mostRecentItemsList;
    }
}