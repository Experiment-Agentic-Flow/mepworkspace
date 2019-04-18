import { browser } from 'protractor';
import { LeftNavPage } from '../pageObjects/leftNavPage';
import { LoginPage } from '../pageObjects/loginPage'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { AdminDashboard } from '../pageObjects/adminDashboardPage'

const leftNav = new LeftNavPage();
const jsonLeftNav = require('../testData/leftNavData.json');
const params = browser.params;
const loginPage = new LoginPage();
const dashboardPage = new DashboardPage();
const browserWaitHelper = new BrowserWaitHelper();
const adminDashboard = new AdminDashboard();

describe('Verify left navigation', () => {
    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    })

    it('Verify the UI content of left navigation panel', () => {
        leftNav.menuItemNamesInLeftNav();
        leftNav.menuItemsIconsInLeftNav();
    });

    it('Ensure the icons of left navigation panel are visible in collapsed state', () => {
        leftNav.hamburgerIcon.click();
        leftNav.menuItemsIconsInLeftNav();
    });

    it('Click projects from left navigation panel to navigate to all projects page', () => {
        leftNav.hamburgerIcon.click();
        leftNav.projectsPageNavigation();
    })

    it('Click libraries from left navigation panel to navigate to cost libraries page', () => {
        leftNav.costLibrariesPageNavigation();
    })

    it('Click dashboard from left navigation panel to navigate to Dashboard page', () => {
        leftNav.dashboardPageNavigation();
    })

    it('Collapse the panel by clicking hamburger icon', () => {
        leftNav.hamburgerIcon.click();
    });

    it('Navigate to cost libraries page by clicking libraries icon from the collapsed left navigation panel', () => {
        leftNav.librariesIconLeftPanelMenu.click();
        expect(leftNav.librariesHeader.getText()).toBe(jsonLeftNav.pageHeaders.librariesPageHeader);
        adminDashboard.verifyMenuIconColourInSelectedUnselectedState(leftNav.librariesIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
        adminDashboard.verifySelectedMenuItemBorderColour(leftNav.barLeftPanelMenu, jsonLeftNav.iconButtonColour.panelBorderColour);
    });

    it('Navigate to projects page by clicking projects icon from the collapsed left navigation panel', () => {
        leftNav.projectsIconLeftPanelMenu.click();
        expect(leftNav.projectsHeader.getText()).toBe(jsonLeftNav.pageHeaders.projectsPageHeader);
        adminDashboard.verifyMenuIconColourInSelectedUnselectedState(leftNav.projectsIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
        adminDashboard.verifySelectedMenuItemBorderColour(leftNav.barLeftPanelMenu, jsonLeftNav.iconButtonColour.panelBorderColour);
    });

    it('Navigate to dashboard page by clicking dashboard icon from the collapsed left navigation panel', () => {
        leftNav.dashboardIconLeftPanelMenu.click();
        expect(leftNav.dashboardHeader.getText()).toBe(jsonLeftNav.pageHeaders.dashboardPageHeader);
        adminDashboard.verifyMenuIconColourInSelectedUnselectedState(leftNav.dashboardIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
        adminDashboard.verifySelectedMenuItemBorderColour(leftNav.barLeftPanelMenu, jsonLeftNav.iconButtonColour.panelBorderColour);
    });

});