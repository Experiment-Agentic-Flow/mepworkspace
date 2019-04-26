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

    ///////////////////////Quick Access Menu///////////////
    dropdownmenu = element(by.css("div [class='dropdown-toggle flexColumnContainer text-button primary-button']"));
    dropdownoptions = element(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show']"));
    dropdownitems = element.all(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'] li a"));
    project = element(by.id("bsdropdown-route-item-Project"));
    estimate = element(by.id("bsdropdown-route-item-Estimate"));
}