import { ElementFinder, browser, by, element } from 'protractor'
import { AdminDashboard } from '../pageObjects/adminDashboardPage'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { LoginPage } from '../pageObjects/loginPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { NavigationHelper } from '../utils/navigationHelper.util';

const loginPage = new LoginPage();
const params = browser.params;
const dashboardPage = new DashboardPage();
const adminDashboard = new AdminDashboard();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();

const jsonAdminDashboard = require('../testData/adminDashboardData.json');

describe("Verify Admin Dashboard", () => {
  it('User should be able to sign in to twine with valid credentials', () => {
    loginPage.login(params.username, params.password);
    browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
    expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
  });

  it("User should be able to navigate to admin portal from dashboard page", () => {
    navigationHelper.navigateToAdminPortal();
  })

  it('Verify the details of admin page left panel when the dashboard menu is selected by default', () => {
    adminDashboard.verifyUXOfAdminLeftPanelDefaultState();
  });

  it('User should be able to navigate to company settings page', () => {
    adminDashboard.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.companySettingsIconAdminPanelMenu, jsonAdminDashboard.panelIcons.defaultColorIcon);
    navigationHelper.navigateToCompanySettingsPage();
    adminDashboard.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.companySettingsIconAdminPanelMenu, jsonAdminDashboard.panelIcons.changedColourIcon);
    adminDashboard.verifySelectedMenuItemBorderColour(adminDashboard.companySettingsIconAdminPanelMenu, jsonAdminDashboard.panelIcons.panelBorderColour);
  });

  it('User should be able to navigate to roles and permissions page', () => {
    adminDashboard.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.rolesIconAdminPanelMenu, jsonAdminDashboard.panelIcons.defaultColorIcon);
    navigationHelper.navigateToRolesAndPermissionsPage();
    adminDashboard.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.rolesIconAdminPanelMenu, jsonAdminDashboard.panelIcons.changedColourIcon);
    adminDashboard.verifySelectedMenuItemBorderColour(adminDashboard.rolesIconAdminPanelMenu, jsonAdminDashboard.panelIcons.panelBorderColour);
  });

  it('User should be able to navigate to users page', () => {
    adminDashboard.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.usersIconAdminPanelMenu, jsonAdminDashboard.panelIcons.defaultColorIcon);
    navigationHelper.navigateToUsersPage();
    adminDashboard.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.usersIconAdminPanelMenu, jsonAdminDashboard.panelIcons.changedColourIcon);
    adminDashboard.verifySelectedMenuItemBorderColour(adminDashboard.usersIconAdminPanelMenu, jsonAdminDashboard.panelIcons.panelBorderColour);
  });

})