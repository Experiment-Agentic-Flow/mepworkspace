import { ElementFinder, browser, by, element } from 'protractor'
import { AdminDashboard } from '../pageObjects/adminDashboardPage'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { LoginPage } from '../pageObjects/loginPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { Common } from '../utils/common.util';

const loginPage = new LoginPage();
const params = browser.params;
const dashboardPage = new DashboardPage();
const adminDashboard = new AdminDashboard();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();
const common = new Common();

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
    adminDashboard.verifyUXOfAdminLeftPanelInDefaultState();
  });

  it('User should be able to navigate to company settings page', () => {
    common.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.companySettingsIconLeftNav, jsonAdminDashboard.colourCode.menuIconDefaultColor);
    navigationHelper.navigateToCompanySettingsPage();
    common.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.companySettingsIconLeftNav, jsonAdminDashboard.colourCode.menuIconSelectedColor);
    common.verifySelectedMenuItemBorderColour(adminDashboard.selectedMenuItemLeftBorder, jsonAdminDashboard.colourCode.selectedMenuItemBorderColour);
  });

  it('User should be able to navigate to roles and permissions page', () => {
    common.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.rolesIconLeftNav, jsonAdminDashboard.colourCode.menuIconDefaultColor);
    navigationHelper.navigateToRolesAndPermissionsPage();
    common.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.rolesIconLeftNav, jsonAdminDashboard.colourCode.menuIconSelectedColor);
    common.verifySelectedMenuItemBorderColour(adminDashboard.selectedMenuItemLeftBorder, jsonAdminDashboard.colourCode.selectedMenuItemBorderColour);
  });

  it('User should be able to navigate to users page', () => {
    common.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.usersIconLeftNav, jsonAdminDashboard.colourCode.menuIconDefaultColor);
    navigationHelper.navigateToUsersPage();
    common.verifyMenuIconColourInSelectedUnselectedState(adminDashboard.usersIconLeftNav, jsonAdminDashboard.colourCode.menuIconSelectedColor);
    common.verifySelectedMenuItemBorderColour(adminDashboard.selectedMenuItemLeftBorder, jsonAdminDashboard.colourCode.selectedMenuItemBorderColour);
  });

})