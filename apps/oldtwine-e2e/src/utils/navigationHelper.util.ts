import { browser, ElementFinder, element, by, protractor } from 'protractor';
import { Common } from './common.util';
import { BrowserWaitHelper } from './browserWaitHelper.util';
import { AdminDashboard } from '../pageObjects/adminDashboardPage';
import { DashboardPage } from '../pageObjects/dashboardPage';
import { PrimaryProjectPage } from '../pageObjects/primaryProjectPage';
import { Libraries } from '../pageObjects/librariesPage';
import { ProjectInventory } from '../pageObjects/projectInventoryPage';
import { EstimateLayoutPage } from '../pageObjects/estimateLayoutPage'
import { LeftNavigationPanel } from '../pageObjects/leftNavigationPanel';

const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const adminDashboard = new AdminDashboard();
const primaryProjectPage = new PrimaryProjectPage();
const dashboardPage = new DashboardPage();
const leftNavigationPanel = new LeftNavigationPanel();
const libraries = new Libraries();
const projectInventoryPage = new ProjectInventory(); 
const estimateLayoutPage = new EstimateLayoutPage();

const jsonDashboardData = require('../testData/dashboardData.json')
const jsonAdminDashboardData = require('../testData/adminDashboardData.json')
const jsonPrimaryProjectPage = require('../testData/primaryProjectPageData.json');
const jsonUsers = require('../testData/usersData.json');
const jsonRolesPermissionsData = require('../testData/rolesPermissionsData.json');
const jsonCompanyDivisions = require('../testData/divisionsCompanySettingsData.json');
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const jsonEstimateLayoutData = require('../testData/estimateLayoutData.json');
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json');

export class NavigationHelper {

    //Method to navigate to admin portal from dashboard page
    navigateToAdminPortal(): void {
        common.clickOnElement(dashboardPage.userProfileIcon)
        browserWaitHelper.waitForElement(dashboardPage.userProfileDropDown);
        expect(dashboardPage.adminLink.isDisplayed()).toBeTruthy();
        common.clickOnElement(dashboardPage.adminLink)
        browserWaitHelper.waitForElement(adminDashboard.adminPortalHeader);
        adminDashboard.adminPortalHeader.getText().then((text) => {
            expect(text).toBe(jsonAdminDashboardData.pageHeaders.dashboardHeader);
        })
    }

    //Method to navigate to company settings page from admin dashboard page
    navigateToCompanySettingsPage(): void {
        common.clickOnElement(adminDashboard.companySettingsLink);
        browserWaitHelper.waitForElement(adminDashboard.adminPortalHeader);
        adminDashboard.adminPortalHeader.getText().then((text) => {
            expect(text).toBe(jsonCompanyDivisions.companySettingsHeaders.english)
        })
    }

    //Method to navigate to roles and permissions page
    navigateToRolesAndPermissionsPage(): void {
        common.clickOnElement(adminDashboard.rolesLink);
        browserWaitHelper.waitForElement(adminDashboard.adminPortalHeader);
        adminDashboard.adminPortalHeader.getText().then((text) => {
            expect(text).toBe(jsonRolesPermissionsData.rolesHeaders.english)
        })
    }

    //Method to navigate to users page
    navigateToUsersPage(): void {
        common.clickOnElement(adminDashboard.usersLink);
        browserWaitHelper.waitForElement(adminDashboard.adminPortalHeader);
        adminDashboard.adminPortalHeader.getText().then((text) => {
            expect(text).toBe(jsonUsers.usersHeaders.english)
        })
    }

    //Method to navigate to cost libraries page
    navigateToCostLibrariesPage(): void {
        common.clickOnElement(leftNavigationPanel.librariesLink);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
    }

    //Method to navigate to projects page from dashboard page
    navigateToProjectsPage(): void {
        common.clickOnElement(leftNavigationPanel.projectsLink);
        browserWaitHelper.waitForElementToBeClickable(primaryProjectPage.createButton);
        browserWaitHelper.waitForElement(primaryProjectPage.allProjectsHeader);
        primaryProjectPage.allProjectsHeader.getText().then((text) => {
            expect(text).toBe(jsonPrimaryProjectPage.allProjects.projectsPageHeader)
        })
    }

    //Method to navigate to Dashboard page using left nav
    navigateToDashboardPage(): void {
        common.clickOnElement(leftNavigationPanel.dashboardLink);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        dashboardPage.dashboardHeader.getText().then((text) => {
            expect(text).toBe(jsonDashboardData.header.dashboardPageHeader)
        })
    }

    //Method to navigate to estimates from project inventory page
    navigateToEstimatesPageFromProjectInventory(): void {
        common.clickOnElement(projectInventoryPage.estimatesDefaultFolder);
        browserWaitHelper.waitForTextToBePresentInElement(estimateLayoutPage.estimates, jsonEstimateLayoutData.titles.estTitle);
    }
}