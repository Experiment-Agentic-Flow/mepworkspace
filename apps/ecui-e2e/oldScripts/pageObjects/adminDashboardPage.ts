import { element, by } from "protractor";
import { Common } from "../utils/common.util";

const jsonAdminDashboard = require('../testData/adminDashboardData.json');
const common = new Common();

export class AdminDashboard {
    adminPortalHeader = element(by.id("admin-title-text"));
    selectedMenuItemLeftBorder = element(by.className("nav-item-selected"));
    dashboardLink = element(by.id("Dashboard"));
    dashboardIconLeftNav = element(by.css("mat-icon[title='Dashboard']"));
    rolesLink = element(by.linkText("Roles & Permissions"));
    usersLink = element(by.linkText("Users"));
    companySettingsLink = element(by.linkText("Company Settings"));
    companySettingsIconLeftNav = element(by.css("mat-icon[title='Company Settings']"));
    rolesIconLeftNav = element(by.css("mat-icon[title='Roles & Permissions']"));
    usersIconLeftNav = element(by.css("mat-icon[title='Users']"));
    estimatesLink = element(by.id("Estimate Attributes"));
    estimatesIconLeftNav = element(by.css("mat-icon[title='Estimate Attributes']"));
    adminAccountHeader = element.all(by.id("parent-menu-Item")).get(0);
    companyHeader = element.all(by.id("parent-menu-Item")).get(1);

    //Method to verify the UX of admin dashboard panel in default state
    verifyUXOfAdminLeftPanelInDefaultState(): void {
        //Admin Account Section
        expect(this.adminAccountHeader.getText()).toBe(jsonAdminDashboard.leftPanelMenuItems.panelHeader1);
        common.verifyUXOfLeftMenuItems(this.dashboardLink, this.dashboardIconLeftNav, jsonAdminDashboard.leftPanelMenuItems.dashboard, jsonAdminDashboard.colourCode.menuIconSelectedColor);
        common.verifySelectedMenuItemBorderColour(this.dashboardIconLeftNav, jsonAdminDashboard.colourCode.selectedMenuItemBorderColour);
        //Company Section
        expect(this.companyHeader.getText()).toBe(jsonAdminDashboard.leftPanelMenuItems.panelHeader2);
        common.verifyUXOfLeftMenuItems(this.companySettingsLink, this.companySettingsIconLeftNav, jsonAdminDashboard.leftPanelMenuItems.companysettings, jsonAdminDashboard.colourCode.menuIconDefaultColor);
        common.verifyUXOfLeftMenuItems(this.rolesLink, this.rolesIconLeftNav, jsonAdminDashboard.leftPanelMenuItems.roles, jsonAdminDashboard.colourCode.menuIconDefaultColor);
        common.verifyUXOfLeftMenuItems(this.usersLink, this.usersIconLeftNav, jsonAdminDashboard.leftPanelMenuItems.users, jsonAdminDashboard.colourCode.menuIconDefaultColor);
        common.verifyUXOfLeftMenuItems(this.estimatesLink, this.estimatesIconLeftNav, jsonAdminDashboard.leftPanelMenuItems.estimate, jsonAdminDashboard.colourCode.menuIconDefaultColor);
    }
}