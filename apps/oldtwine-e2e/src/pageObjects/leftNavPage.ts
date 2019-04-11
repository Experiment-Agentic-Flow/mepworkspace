import { by, element } from 'protractor';
import { DashboardPage } from '../pageObjects/dashboardPage';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { AdminDashboard } from '../pageObjects/adminDashboardPage';

const dashboardPage = new DashboardPage();
const jsonLeftNav = require('../testData/leftNavData.json');
const navigationHelper = new NavigationHelper();
const adminDashboard = new AdminDashboard();


export class LeftNavPage {

  hamburgerIcon = element(by.css("div[class='icon-div']"));
  companyNameText = element(by.css("div[class='flexColumnStatic companyName']"));
  companyImageHeader = element(by.css("div[class='flexRowStatic flexColumnContainer header companyMenuImage']"));
  dashboardIconLeftPanelMenu = element(by.css("mat-icon[title='Dashboard']"));
  projectsIconLeftPanelMenu = element(by.css("mat-icon[title='Projects']"));
  librariesIconLeftPanelMenu = element(by.css("div > div > a > mat-icon[title='Libraries']"));
  barLeftPanelMenu = element(by.css("div[class='flexRowStatic nav-item nav-item-selected']"));
  reportingIconLeftPanelMenu = element(by.id("Reporting")).element(by.css("mat-icon[title='Reporting']"));
  costHistoryIconLeftPanelMenu = element(by.id("Cost History")).element(by.css("mat-icon[title='Cost History']"));
  activityIconLeftPanelMenu = element(by.id("Activity")).element(by.css("mat-icon[title='Activity']"));
  settingsIconLeftPanelMenu = element(by.id("Settings")).element(by.css("mat-icon[title='Settings']"));
  dashboardHeader = element(by.css("combo-title > div > div > span[title='DASHBOARD']"));
  librariesHeader = element(by.css("combo-title > div > div > span[title='COST LIBRARIES & SYSTEM-LEVEL TABLES']"));
  projectsHeader = element(by.css("combo-title > div > div > span[title='ALL PROJECTS']"));

  menuItemNamesInLeftNav(): any {
    expect(this.companyImageHeader.isDisplayed()).toBeTruthy();
    expect(this.companyNameText.isDisplayed()).toBeTruthy();
    expect(this.companyNameText.getText()).toBe(jsonLeftNav.panelMenuText.trimbleTitle);
    expect(dashboardPage.dashboardLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.dashboardLink.getText()).toContain(jsonLeftNav.panelMenuText.dashboardMenu);
    expect(dashboardPage.projectsLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.projectsLink.getText()).toContain(jsonLeftNav.panelMenuText.projectsMenu);
    expect(dashboardPage.librariesLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.librariesLink.getText()).toContain(jsonLeftNav.panelMenuText.librariesMenu);
    expect(dashboardPage.reportingLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.reportingLink.getText()).toContain(jsonLeftNav.panelMenuText.reportingMenu);
    expect(dashboardPage.costHistoryLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.costHistoryLink.getText()).toContain(jsonLeftNav.panelMenuText.costHistoryMenu);
    expect(dashboardPage.activityLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.activityLink.getText()).toContain(jsonLeftNav.panelMenuText.activityMenu);
    expect(dashboardPage.settingsLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.settingsLink.getText()).toContain(jsonLeftNav.panelMenuText.setingsMenu);
  }

  menuItemsIconsInLeftNav(): any {
    expect(this.dashboardIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.projectsIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.librariesIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.reportingIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.costHistoryIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.activityIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.settingsIconLeftPanelMenu.isDisplayed()).toBeTruthy();
  }

  //Method to navigate to cost library landing page and verify the UX of Libraries menu item
  costLibrariesPageNavigation(): void {
    navigationHelper.navigateToCostLibrariesPage();
    adminDashboard.verifyMenuIconColourInSelectedUnselectedState(this.librariesIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
    adminDashboard.verifySelectedMenuItemBorderColour(this.barLeftPanelMenu, jsonLeftNav.iconButtonColour.panelBorderColour);
  }

  //Method to navigate to all projects page and verify the UX of projects menu item
  projectsPageNavigation(): void {
    navigationHelper.navigateToProjectsPage();
    adminDashboard.verifyMenuIconColourInSelectedUnselectedState(this.projectsIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
    adminDashboard.verifySelectedMenuItemBorderColour(this.barLeftPanelMenu, jsonLeftNav.iconButtonColour.panelBorderColour);
  }

  //Method to navigate to all projects page and verify the UX of projects menu item
  dashboardPageNavigation(): void {
    navigationHelper.navigateToDashboardPage();
    adminDashboard.verifyMenuIconColourInSelectedUnselectedState(this.dashboardIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
    adminDashboard.verifySelectedMenuItemBorderColour(this.barLeftPanelMenu, jsonLeftNav.iconButtonColour.panelBorderColour);
  }

}