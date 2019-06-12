import { browser, protractor } from 'protractor';
import { LoginPage } from '../pageObjects/loginPage';
import { Common } from '../utils/common.util';
import { DashboardPage } from '../pageObjects/dashboardPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { CreateNewProject } from '../pageObjects/createNewProjectPage';
import { CreateNewEstimatePage } from '../pageObjects/createNewEstimatePage';
import { PrimaryProjectPage } from '../pageObjects/primaryProjectPage';
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";
import { ProjectInventory } from "../pageObjects/projectInventoryPage";

const loginPage = new LoginPage();
const params = browser.params;
const navigationHelper = new NavigationHelper();
const dashboardPage = new DashboardPage();
const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const projectInventory = new ProjectInventory();
const createNewProject = new CreateNewProject();
const createNewEstimate = new CreateNewEstimatePage();
const primaryProjectPage = new PrimaryProjectPage();

const jsonDashboard = require('../testData/dashboardData.json')

describe("Verify Dashboard Page", () => {
    beforeEach(() => {
        common.Init();
    });

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed()).toBeTruthy();
    });

    it("Verify that the dashboard page is loaded", () => {
        expect(dashboardPage.dashboardHeader.getText()).toBe(jsonDashboard.header.dashboardPageHeader);
    });

    // ***************  Quick Access Menu  ***************//

    // it('Verify that the user can able to open and close the drop down by clicking on QAM', () => {
    //     dashboardPage.dropdownmenu.click();
    //     dashboardPage.dropdownmenu.click();
    // });

    // it('Verify that the user can able to open and close the drop down by hitting "ENTER" key QAM has to focus', () => {
    //     dashboardPage.dropdownmenu.sendKeys(protractor.Key.ENTER)
    //     dashboardPage.dropdownmenu.sendKeys(protractor.Key.ENTER)
    // });

    // it('Verify that the user can able to open and close the drop down by hitting "Space Bar" key QAM has focus', () => {
    //     dashboardPage.dropdownmenu.sendKeys(protractor.Key.SPACE)
    //     dashboardPage.dropdownmenu.sendKeys(protractor.Key.SPACE)
    // });

    // it('Clicking outside the drop down should close the drop down list', () => {
    //     dashboardPage.dropdownmenu.click();
    //     dashboardPage.dashboardHeader.click();

    // });

    // it('Verify the drop down menu item\'s content', () => {
    //     common.compareDropDownMenuItemsWithExpectedListItems(dashboardPage.dropdownmenu, dashboardPage.dropdownoptions, dashboardPage.dropdownitems, jsonDashboard.quickAccessDropdown.expdditems)
    // });

    // it('Verify the tab functionality of Quick access menu', () => {
    //     dashboardPage.dropdownmenu.click();
    //     dashboardPage.project.sendKeys(protractor.Key.TAB);
    //     dashboardPage.dropdownmenu.click();
    // });

    // it('Verify that the user is able to navigate down the drop down list items using arrow down key', () => {
    //     dashboardPage.dropdownmenu.click();
    //     dashboardPage.dropdownmenu.sendKeys(protractor.Key.DOWN);
    //     dashboardPage.project.sendKeys(protractor.Key.ARROW_DOWN);

    // })

    // it('Verify that the user is able to navigate through the drop-down list items using arrow up key', () => {
    //     dashboardPage.estimate.sendKeys(protractor.Key.ARROW_UP);
    //     dashboardPage.dropdownmenu.click();
    // });

    // it('Verify that project creation wizard is displayed upon clicking on the menu item - Project', () => {
    //     dashboardPage.dropdownmenu.click();
    //     dashboardPage.project.click();
    //     browserWaitHelper.waitForElement(createNewProject.stepIndicator);
    //     createNewProject.escButton.click();
    // });

    // it('Verify that estimate creation wizard is displayed upon clicking on the menu item - Estimate', () => {
    //     dashboardPage.dropdownmenu.click();
    //     dashboardPage.estimate.click();
    //     createNewEstimate.escButton.click();
    // });

    // // it('Verify that the user is able open project creation wizard in new tab upon selecting open in new tab',()=>{
    // //     dashboardPage.dropdownmenu.click();
    // //     dashboardPage.project.sendKeys(protractor.Key.CONTROL , protractor.Key.ENTER);
    // //     browser.sleep(2000);
    // // });

    // // it('Verify that the user is able open estimate creation wizard in new tab upon selecting open in new tab',()=>{
    // //     dashboardPage.dropdownmenu.click();
    // //     dashboardPage.estimate.sendKeys(protractor.Key.CONTROL,protractor.Key.ENTER);
    // // })


    //***************  Most Recent Items  ***************//

    it('Verify that the most recent items table has a header and five default columns with sorting icon placed in Last modified column header by default', () => {
        dashboardPage.mostRecentItemsTableComponents();
        expect(dashboardPage.sortingIconDefaultPosition.isDisplayed()).toBeTruthy();
    });

    it('Navigate to projects page from left navigation panel and create a new project', () => {
        navigationHelper.navigateToProjectsPage();
        primaryProjectPage.createNewProjectWithDynamicNameFromPrimaryProjectsPage();
    });

    it('Navigate to dashboard page from left navigation panel and check whether the newly created project gets displayed the table', () => {
        navigationHelper.navigateToDashboardPage();
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.tableFirstRowName.getText(), MyGlobals.projectsList[0]);
    });

    it('Verify that the last modified date of the newly created project is updated', () => {
        browser.sleep(5000)
        common.verifyRecordedModifiedDate(dashboardPage.lastModifiedList.first());
    });

    it('Navigate to projects page from left navigation panel and create project 1', () => {
        navigationHelper.navigateToProjectsPage();
        browserWaitHelper.waitForElement(primaryProjectPage.allProjectsHeader);
        primaryProjectPage.createNewProjectWithDynamicNameFromPrimaryProjectsPage();
    });

    it('Navigate to dashboard page and verify that the last modified date of the newly created project is updated', () => {
        navigationHelper.navigateToDashboardPage();
        browser.sleep(5000)
        common.verifyRecordedModifiedDate(dashboardPage.lastModifiedList.first());
    });

    it('Navigate to projects page from left navigation panel and create project 2', () => {
        navigationHelper.navigateToProjectsPage();
        browserWaitHelper.waitForElement(primaryProjectPage.allProjectsHeader);
        primaryProjectPage.createNewProjectWithDynamicNameFromPrimaryProjectsPage();
    });

    it('Navigate to dashboard page and verify that the last modified date of the newly created project is updated', () => {
        navigationHelper.navigateToDashboardPage();
        browser.sleep(5000)
        common.verifyRecordedModifiedDate(dashboardPage.lastModifiedList.first());
    });

    it('Navigate to projects page from left navigation panel and create project 3', () => {
        navigationHelper.navigateToProjectsPage();
        browserWaitHelper.waitForElement(primaryProjectPage.allProjectsHeader);
        primaryProjectPage.createNewProjectWithDynamicNameFromPrimaryProjectsPage();
    });

    it('Navigate to dashboard page and verify that the last modified date of the newly created project is updated', () => {
        navigationHelper.navigateToDashboardPage();
        browser.sleep(5000)
        common.verifyRecordedModifiedDate(dashboardPage.lastModifiedList.first());
    });

    it('Check whether the projects are displayed in the most recents table such a way that the latest created one gets displayed at the top', () => {
        navigationHelper.navigateToDashboardPage();
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.tableFirstRowName.getText(), MyGlobals.projectsList[3]);
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.tableSecondRowName.getText(), MyGlobals.projectsList[2]);
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.tableThirdRowName.getText(), MyGlobals.projectsList[1]);
    });

    it('Create an estimate from a newly created project', () => {
        navigationHelper.navigateToProjectsPage();
        browserWaitHelper.waitForElement(primaryProjectPage.allProjectsHeader);
        createNewEstimate.createNewEstimateUnderNewProject();
    });

    it('Navigate to dashboard page and verify that the last modified date of the newly created estimate and project are updated', () => {
        navigationHelper.navigateToDashboardPage();
        common.verifyRecordedModifiedDate(dashboardPage.lastModifiedList.first());
        common.verifyRecordedModifiedDate(dashboardPage.lastModifiedList.get(1));
    });

    it('Check whether the newly created estimate tops the table rows with its associated project next to it', () => {
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.tableFirstRowName.getText(), MyGlobals.estimatesList[0]);
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.tableSecondRowName.getText(), MyGlobals.projectsList[4]);
    });

    it('Create another estimate from another new project', () => {
        navigationHelper.navigateToProjectsPage();
        browserWaitHelper.waitForElement(primaryProjectPage.allProjectsHeader);
        createNewEstimate.createNewEstimateUnderNewProject();
    });

    it('Navigate to dashboard page and verify that the last modified date of the newly created project is updated', () => {
        navigationHelper.navigateToDashboardPage();
        common.verifyRecordedModifiedDate(dashboardPage.lastModifiedList.first());
        common.verifyRecordedModifiedDate(dashboardPage.lastModifiedList.get(1));
    });

    it('Check whether the newly created estimate tops the table rows with its associated project next to it', () => {
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.tableFirstRowName.getText(), MyGlobals.estimatesList[1]);
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.tableSecondRowName.getText(), MyGlobals.projectsList[5]);
    });

    it('Create another estimate from another new project', () => {
        navigationHelper.navigateToProjectsPage();
        browserWaitHelper.waitForElement(primaryProjectPage.allProjectsHeader);
        createNewEstimate.createNewEstimateUnderNewProject();
    });

    it('Navigate to dashboard page and verify that the last modified date of the newly created project is updated', () => {
        navigationHelper.navigateToDashboardPage();
        common.verifyRecordedModifiedDate(dashboardPage.lastModifiedList.first());
        common.verifyRecordedModifiedDate(dashboardPage.lastModifiedList.get(1));
    });

    it('Check whether the newly created estimate tops the table rows with its associated project next to it', () => {
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.tableFirstRowName.getText(), MyGlobals.estimatesList[2]);
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.tableSecondRowName.getText(), MyGlobals.projectsList[6]);
    });

    it('Navigate to projects page from left navigation panel and create a new project', () => {
        navigationHelper.navigateToProjectsPage();
        primaryProjectPage.createNewProjectWithDynamicNameFromPrimaryProjectsPage();
    });

    it('Navigate to dashboard page from left navigation panel and check whether the newly created project gets displayed the table', () => {
        navigationHelper.navigateToDashboardPage();
        browserWaitHelper.waitForTextToBePresentInElement(dashboardPage.tableFirstRowName.getText(), MyGlobals.projectsList[7]);
    });

    it('Verify that the last modified date of the newly created project is updated', () => {
        browserWaitHelper.waitForElement(dashboardPage.lastModifiedList.first());
        common.verifyRecordedModifiedDate(dashboardPage.lastModifiedList.first());
    });

    it('Verify that upon clicking the created project in the most recents item, it navigates to project inventory page', () => {
        dashboardPage.nameList.first().click();
        browserWaitHelper.waitForTextToBePresentInElement(projectInventory.headerProjectName, MyGlobals.projectsList[7]);
        browserWaitHelper.waitForElement(projectInventory.projectInventoryCrumb);
    });

    it('Verify that the most recent content displays only the last modified 10 items', () => {
        navigationHelper.navigateToDashboardPage();
        dashboardPage.retrieveMostRecentItems();
        expect(MyGlobals.mostRecentItemsList).not.toContain(MyGlobals.projectsList[0]);
    });


    it("Verify that the most recents list is sorted in ascending order based on name", () => {
        common.sortTable(dashboardPage.nameList, dashboardPage.nameColumnHeader, "asc")
    });

    it("Verify that the most recents list is sorted in descending order based on name", () => {
        common.sortTable(dashboardPage.nameList, dashboardPage.nameColumnHeader, "des")
    });

    it("Verify that the most recents list is sorted in ascending order based on date", () => {
        common.sortTable(dashboardPage.dateList, dashboardPage.dateColumnHeader, "asc")
    });

    it("Verify that the most recents list is sorted in descending order based on date", () => {
        common.sortTable(dashboardPage.dateList, dashboardPage.dateColumnHeader, "des")
    });

    it("Verify that the most recents list is sorted in ascending order based on location", () => {
        common.sortTable(dashboardPage.locationList, dashboardPage.locationColumnHeader, "asc")
    });

    it("Verify that the most recents list is sorted in descending order based on location", () => {
        common.sortTable(dashboardPage.locationList, dashboardPage.locationColumnHeader, "des")
    });

    it("Verify that the most recents list is sorted in ascending order based on owner", () => {
        common.sortTable(dashboardPage.ownerList, dashboardPage.ownerColumnHeader, "asc")
    });

    it("Verify that the most recents list is sorted in descending order based on owner", () => {
        common.sortTable(dashboardPage.ownerList, dashboardPage.ownerColumnHeader, "des")
    });

    it("Verify that the most recents list is sorted in ascending order based on date last modified", () => {
        common.sortTable(dashboardPage.lastModifiedList, dashboardPage.lastModifiedColumnHeader, "asc")
    });

    it("Verify that the most recents list is sorted in descending order based on last modified", () => {
        common.sortTable(dashboardPage.lastModifiedList, dashboardPage.lastModifiedColumnHeader, "des")
    });


    //***************  Navigate to Admin Portal  ***************//

    it("User should be able to navigate to admin portal from dashboard page", () => {
        navigationHelper.navigateToAdminPortal();
    })
}) 