import { browser } from 'protractor';
import { LeftNavigationPanel } from '../pageObjects/leftNavigationPanel';
import { LoginPage } from '../pageObjects/loginPage'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { PrimaryProjectPage } from '../pageObjects/primaryProjectPage';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { ProjectInventory } from '../pageObjects/projectInventoryPage';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { Common } from '../utils/common.util';
import { Libraries } from '../pageObjects/librariesPage';

const params = browser.params;
const loginPage = new LoginPage();
const common = new Common();
const libraries = new Libraries();
const dashboardPage = new DashboardPage();
const browserWaitHelper = new BrowserWaitHelper();
const leftNavigationPanel = new LeftNavigationPanel();
const projectInventory = new ProjectInventory();
const primaryProjectPage = new PrimaryProjectPage();
const navigationHelper = new NavigationHelper();

const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json')
const jsonLeftNav = require('../testData/leftNavigationPanelData.json');
const jsonPrimaryProjectPage = require('../testData/primaryProjectPageData.json');
const jsonDashboard = require('../testData/dashboardData.json')

describe('Verify left navigation panel', () => {
    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    })

    it('Verify the default UX of left navigation menu', () => {
        leftNavigationPanel.verifyUXOfLeftNavPanelInDefaultState();
    });

    it('Verify that the user is able to navigate to primary projects page by clicking on menu item projects from the left navigation panel', () => {
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.projectsIconLeftNavMenu, jsonLeftNav.colorCode.menuIconDefaultColor);
        navigationHelper.navigateToProjectsPage();
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.projectsIconLeftNavMenu, jsonLeftNav.colorCode.menuIconSelectedColor);
        common.verifySelectedMenuItemBorderColour(leftNavigationPanel.selectedMenuItemLeftBorder, jsonLeftNav.colorCode.selectedMenuItemBorderColour);
    })

    it('Verify whether default project is displayed under second level navigation panel', () => {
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
        expect(leftNavigationPanel.showMoreLessButton.getText()).toBe(jsonLeftNav.secondLevelNavigationMenu.showLess);
    });

    it('Click show less option to collapse the panel and check whether show more opton is displayed', () => {
        leftNavigationPanel.showMoreLessButton.click();
        expect(leftNavigationPanel.showMoreLessButton.getText()).toBe(jsonLeftNav.secondLevelNavigationMenu.showMore);
    });

    it('Verify whether the user can navigate to a respective project inventory page by clicking on the respective project from second level navigation panel', () => {
        leftNavigationPanel.secondLevelNavigationExistingProject.getText().then((selectedProjectName) => {
            leftNavigationPanel.secondLevelNavigationExistingProject.click();
            browserWaitHelper.waitForTextToBePresentInElement(projectInventory.headerProjectName, selectedProjectName);
        })
    });

    it('User should be able to navigate to cost libraries landing page by clicking on libraries from left navigation panel', () => {
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.librariesIconLeftNavMenu, jsonLeftNav.colorCode.menuIconDefaultColor);
        navigationHelper.navigateToCostLibrariesPage();
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.librariesIconLeftNavMenu, jsonLeftNav.colorCode.menuIconSelectedColor);
        common.verifySelectedMenuItemBorderColour(leftNavigationPanel.selectedMenuItemLeftBorder, jsonLeftNav.colorCode.selectedMenuItemBorderColour);
    })

    it('User should be able to navigate back to dashboard page from cost libraries page', () => {
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.dashboardIconLeftNavMenu, jsonLeftNav.colorCode.menuIconDefaultColor);
        navigationHelper.navigateToDashboardPage();
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.dashboardIconLeftNavMenu, jsonLeftNav.colorCode.menuIconSelectedColor);
        common.verifySelectedMenuItemBorderColour(leftNavigationPanel.selectedMenuItemLeftBorder, jsonLeftNav.colorCode.selectedMenuItemBorderColour);
    })

    it('Collapse the left panel by clicking on the hamburger icon', () => {
        leftNavigationPanel.hamburgerIcon.click();
    });

    it('User should be able to navigate to cost libraries landing page by clicking on libraries icon from the left navigation(collapsed state)', () => {
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.librariesIconLeftNavMenu, jsonLeftNav.colorCode.menuIconDefaultColor);
        leftNavigationPanel.librariesIconLeftNavMenu.click();
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.librariesIconLeftNavMenu, jsonLeftNav.colorCode.menuIconSelectedColor);
        common.verifySelectedMenuItemBorderColour(leftNavigationPanel.selectedMenuItemLeftBorder, jsonLeftNav.colorCode.selectedMenuItemBorderColour);
    });

    it('User should be able to navigate to projects page by clicking on projects icon from the left navigation(collapsed state)', () => {
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.projectsIconLeftNavMenu, jsonLeftNav.colorCode.menuIconDefaultColor);
        leftNavigationPanel.projectsIconLeftNavMenu.click();
        browserWaitHelper.waitForTextToBePresentInElement(primaryProjectPage.allProjectsHeader, jsonPrimaryProjectPage.allProjects.projectsPageHeader);
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.projectsIconLeftNavMenu, jsonLeftNav.colorCode.menuIconSelectedColor);
        common.verifySelectedMenuItemBorderColour(leftNavigationPanel.selectedMenuItemLeftBorder, jsonLeftNav.colorCode.selectedMenuItemBorderColour);
    });

    it('User should be able to navigate back to dashboard page by clicking on dashboard icon from the left navigation(collapsed state)', () => {
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.dashboardIconLeftNavMenu, jsonLeftNav.colorCode.menuIconDefaultColor);
        leftNavigationPanel.dashboardIconLeftNavMenu.click();
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.dashboardHeader, jsonDashboard.header.dashboardPageHeader)
        common.verifyMenuIconColourInSelectedUnselectedState(leftNavigationPanel.dashboardIconLeftNavMenu, jsonLeftNav.colorCode.menuIconSelectedColor);
        common.verifySelectedMenuItemBorderColour(leftNavigationPanel.selectedMenuItemLeftBorder, jsonLeftNav.colorCode.selectedMenuItemBorderColour);
    });
});