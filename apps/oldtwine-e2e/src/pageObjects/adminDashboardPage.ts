import { element, by } from "protractor";

const jsonAdminDashboard = require('../testData/adminDashboardData.json');

export class AdminDashboard {
    adminPortalHeader = element(by.id("admin-title-text"));
    dashboardLink = element(by.id("Dashboard"));
    dashboardIconAdminPanelMenu = element(by.css("mat-icon[title='Dashboard']"));
    rolesLink = element(by.linkText("Roles & Permissions"));
    usersLink = element(by.linkText("Users"));
    companySettingsLink = element(by.linkText("Company Settings"));
    companySettingsIconAdminPanelMenu = element(by.css("mat-icon[title='Company Settings']"));
    rolesIconAdminPanelMenu = element(by.css("mat-icon[title='Roles & Permissions']"));
    usersIconAdminPanelMenu = element(by.css("mat-icon[title='Users']"));
    estimatesLink = element(by.id("Estimate Attributes"));
    estimatesIconAdminPanelMenu = element(by.css("mat-icon[title='Estimate Attributes']"));
    adminAccountHeader = element.all(by.id("parent-menu-Item")).get(0);
    companyHeader = element.all(by.id("parent-menu-Item")).get(1);

    //Method to verify the colour of menu icon in selected/de-selected state
    verifyMenuIconColourInSelectedUnselectedState(menuIcon, expectedIconColour): void {
        menuIcon.getCssValue("color").then((colour) => {
            expect(colour).toBe(expectedIconColour);
        });
    }
    
    //Method to verify the UX of left menu items
    verifyUXOfLeftMenuItems(menuItem, menuIcon, expectedHeaderText, expectedIconColour): void {
        expect(menuItem.getText()).toBe(expectedHeaderText);
        this.verifyMenuIconColourInSelectedUnselectedState(menuIcon, expectedIconColour);
    }

    //Method to verify the selected menu item border colour
    verifySelectedMenuItemBorderColour(menuIcon, expectedBorderColour): void {
        menuIcon.getCssValue("border-left").then((borderLeft) => {
            expect(borderLeft).toBe(expectedBorderColour);
        });
    }

    //Method to verify the UX of admin dashboard panel in default state
    verifyUXOfAdminLeftPanelDefaultState(): void {
        //Admin Account Section
        expect(this.adminAccountHeader.getText()).toBe(jsonAdminDashboard.leftPanelMenus.panelHeader1);
        this.verifyUXOfLeftMenuItems(this.dashboardLink, this.dashboardIconAdminPanelMenu, jsonAdminDashboard.leftPanelMenus.panelDashboard, jsonAdminDashboard.panelIcons.changedColourIcon);
        this.verifySelectedMenuItemBorderColour(this.dashboardIconAdminPanelMenu, jsonAdminDashboard.panelIcons.panelBorderColour);
        //Company Section
        expect(this.companyHeader.getText()).toBe(jsonAdminDashboard.leftPanelMenus.panelHeader2);
        this.verifyUXOfLeftMenuItems(this.companySettingsLink,  this.companySettingsIconAdminPanelMenu, jsonAdminDashboard.leftPanelMenus.panelCompanysettings, jsonAdminDashboard.panelIcons.defaultColorIcon);
        this.verifyUXOfLeftMenuItems(this.rolesLink, this.rolesIconAdminPanelMenu, jsonAdminDashboard.leftPanelMenus.panelRoles, jsonAdminDashboard.panelIcons.defaultColorIcon);
        this.verifyUXOfLeftMenuItems(this.usersLink, this.usersIconAdminPanelMenu, jsonAdminDashboard.leftPanelMenus.panelUsers, jsonAdminDashboard.panelIcons.defaultColorIcon);
        this.verifyUXOfLeftMenuItems(this.estimatesLink, this.estimatesIconAdminPanelMenu, jsonAdminDashboard.leftPanelMenus.panelEstimate, jsonAdminDashboard.panelIcons.defaultColorIcon);
    }
}

