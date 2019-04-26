import { browser } from 'protractor';
import { LeftNavigationPanel } from '../pageObjects/leftNavigationPanel';
import { LoginPage } from '../pageObjects/loginPage'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { PrimaryProjectPage } from '../pageObjects/primaryProjectPage';
import { SystemLevelTables } from '../pageObjects/systemLevelTable';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { ProjectInventory } from '../pageObjects/projectInventoryPage';
import { AdminDashboard } from '../pageObjects/adminDashboardPage';
import { NavigationHelper } from '../utils/navigationHelper.util';

const params = browser.params;
const loginPage = new LoginPage();
const dashboardPage = new DashboardPage();
const browserWaitHelper = new BrowserWaitHelper();
const leftNavigationPanel = new LeftNavigationPanel();
const adminDashboard = new AdminDashboard();
const projectInventory = new ProjectInventory();
const primaryProjectPage = new PrimaryProjectPage();
const systemLevelTables = new SystemLevelTables();
const navigationHelper = new NavigationHelper();
const jsonLeftNav = require('../testData/leftNavigationPanelData.json');
const jsonPrimaryProjectPage = require('../testData/primaryProjectPageData.json');
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const jsonDashboard = require('../testData/dashboardData.json')

describe('Verify left navigation panel', () => {
    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    })

    it('Verify the UI content of left navigation panel', () => {
        leftNavigationPanel.verifyUXofLeftNavigationPanelMenuItems();
        leftNavigationPanel.verifyUXofLeftNavigationPanelMenuIcons();
    });

    it('Ensure the icons of left navigation panel are visible in collapsed state', () => {
        leftNavigationPanel.hamburgerIcon.click();
        leftNavigationPanel.verifyUXofLeftNavigationPanelMenuIcons();
    });

    it('Click projects from left navigation panel to navigate to all projects page', () => {
        leftNavigationPanel.hamburgerIcon.click();
        navigationHelper.navigateToProjectsPage();
        adminDashboard.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.projectsIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
        adminDashboard.verifySelectedMenuItemBorderColour(leftNavigationPanel.leftPanelBlueBorder, jsonLeftNav.iconButtonColour.panelBorderColour);
    })

    it('Verify whether default project is displayed under second level navigation panel', () => {
        expect(leftNavigationPanel.secondLevelNavigationDefaultProject.isDisplayed()).toBeTruthy();
        expect(leftNavigationPanel.secondLevelNavigationDefaultProject.getText()).toBe(jsonLeftNav.secondLevelNavigationMenu.defaultProjectName);
    });

    it('Verify the presence of scroll bar in left navigation panel when second level navigation panel is expanded', () => {
        expect(leftNavigationPanel.secondLevelNavigationPanelScrollbar.isDisplayed()).toBeTruthy();
    });

    it('Verify whether newly created project gets displayed after My project in second level navigation panel', () => {
        leftNavigationPanel.ensureNewlyCreatedProjectIsDisplayedAfterMyProjectInSecondLevelNavigationPanel();
    });

    it('Check whether show more option is visible in second level navigation panel', () => {
        leftNavigationPanel.verifyThePresenceOfShowMoreOptionInSecondLevelNavigationPanel();
    });

    it('Click show more option to expand the panel and check whether show less option is displayed', () => {
        leftNavigationPanel.showMoreLessButton.click();
        expect(leftNavigationPanel.showMoreLessButton.getText()).toBe(jsonLeftNav.secondLevelNavigationMenu.lessProjects);
    });

    it('Click show less option to collapse the panel and check whether show more opton is displayed', () => {
        leftNavigationPanel.showMoreLessButton.click();
        expect(leftNavigationPanel.showMoreLessButton.getText()).toBe(jsonLeftNav.secondLevelNavigationMenu.moreProjects);
    });

    it('Verify whether user can navigate to a respective project inventory page by clicking a project item in second level navigation panel ', () => {
        leftNavigationPanel.secondLevelNavigationCreatedProject.click();
        browserWaitHelper.waitForElement(projectInventory.projectInventoryCrumb);
        expect(projectInventory.projectInventoryCrumb.getText()).toBe(jsonLeftNav.pageHeaders.inventoryPageHeader);
    });

    it('Click libraries from left navigation panel to navigate to cost libraries page', () => {
        navigationHelper.navigateToCostLibrariesPage();
        adminDashboard.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.librariesIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
        adminDashboard.verifySelectedMenuItemBorderColour(leftNavigationPanel.leftPanelBlueBorder, jsonLeftNav.iconButtonColour.panelBorderColour);
    })

    it('Click dashboard from left navigation panel to navigate to Dashboard page', () => {
        navigationHelper.navigateToDashboardPage();
        adminDashboard.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.dashboardIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
        adminDashboard.verifySelectedMenuItemBorderColour(leftNavigationPanel.leftPanelBlueBorder, jsonLeftNav.iconButtonColour.panelBorderColour);
    })

    it('Collapse the panel by clicking hamburger icon', () => {
        leftNavigationPanel.hamburgerIcon.click();
    });

    it('Navigate to cost libraries page by clicking libraries icon from the collapsed left navigation panel', () => {
        leftNavigationPanel.librariesIconLeftPanelMenu.click();
        expect(systemLevelTables.costLibrariesPageHeader.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.pageHeader);
        adminDashboard.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.librariesIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
        adminDashboard.verifySelectedMenuItemBorderColour(leftNavigationPanel.leftPanelBlueBorder, jsonLeftNav.iconButtonColour.panelBorderColour);
    });

    it('Navigate to projects page by clicking projects icon from the collapsed left navigation panel', () => {
        leftNavigationPanel.projectsIconLeftPanelMenu.click();
        expect(primaryProjectPage.allProjectsHeader.getText()).toBe(jsonPrimaryProjectPage.allProjects.projectsPageHeader);
        adminDashboard.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.projectsIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
        adminDashboard.verifySelectedMenuItemBorderColour(leftNavigationPanel.leftPanelBlueBorder, jsonLeftNav.iconButtonColour.panelBorderColour);
    });

    it('Navigate to dashboard page by clicking dashboard icon from the collapsed left navigation panel', () => {
        leftNavigationPanel.dashboardIconLeftPanelMenu.click();
        expect(dashboardPage.dashboardHeader.getText()).toBe(jsonDashboard.dashboardheaders.english);
        adminDashboard.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.dashboardIconLeftPanelMenu, jsonLeftNav.iconButtonColour.expectedIconColour);
        adminDashboard.verifySelectedMenuItemBorderColour(leftNavigationPanel.leftPanelBlueBorder, jsonLeftNav.iconButtonColour.panelBorderColour);
    });
});