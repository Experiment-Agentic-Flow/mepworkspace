import { element, by } from "protractor";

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
}