import { browser } from 'protractor';
import { LoginPage } from '../pageObjects/loginPage'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { CreateNewEstimatePage } from '../pageObjects/createNewEstimatePage';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { PrimaryProjectPage } from '../pageObjects/primaryProjectPage';
import { EstimateLayoutPage } from '../pageObjects/estimateLayoutPage';
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";
import { ProjectInventory } from "../pageObjects/projectInventoryPage";
import { Common } from '../utils/common.util';

const params = browser.params;
const loginPage = new LoginPage();
const common = new Common();
const dashboardPage = new DashboardPage();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();
const primaryProjectPage = new PrimaryProjectPage();
const estimateLayoutPage = new EstimateLayoutPage();
const projectInventoryPage = new ProjectInventory();
const createNewEstimatePage = new CreateNewEstimatePage();
const jsonEstimateLayoutData = require('../testData/estimateLayoutData.json')

describe('Estimate-Layout validation', () => {

    beforeEach(() => {
        common.Init();
    });

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    })

    it('Click projects from left navigation panel to navigate to all projects page', () => {
        navigationHelper.navigateToProjectsPage();
    });

    it('Verify that the user is able to create a new estimate under a new project from primary projects Page', () => {
        createNewEstimatePage.createNewEstimateUnderNewProject();
        navigationHelper.navigateToProjectsPage();
        browser.refresh();
        primaryProjectPage.newTileProjectname.click();
    });

    it('Verify that the user is in recently created project', () => {
        browserWaitHelper.waitForTextToBePresentInElement(projectInventoryPage.projectTitle, MyGlobals.newlyAddedProjectName)
    });

    it('Verify that the user is able to navigate to estimates from project inventory page', () => {
        navigationHelper.navigateToEstimatesPageFromProjectInventory();
    });

    it('Verify that the user is in recently created project\'s Estimate folder', () => {
        browserWaitHelper.waitForTextToBePresentInElement(estimateLayoutPage.headerProjectName, MyGlobals.newlyAddedProjectName)
    });

    it('Verify that the created estimate is listed in the estimate layout', () => {
        browserWaitHelper.waitForTextToBePresentInElement(estimateLayoutPage.estimateNameList.first(), MyGlobals.estimatesList);
    })

    it('Verify that the modified date of the newly created estimate is updated', () => {
        common.verifyRecordedModifiedDate(estimateLayoutPage.modifiedDateList);
    })

    it('Verify that the user is able to navigate to back to project inventory page by clicking on the project inventory link', () => {
        estimateLayoutPage.projectInventoryLink.click();
        browser.refresh();
        browserWaitHelper.waitForTextToBePresentInElement(projectInventoryPage.projectTitle, MyGlobals.newlyAddedProjectName);
        navigationHelper.navigateToEstimatesPageFromProjectInventory();
    });

    it('Verify that the Estimate Layout table has three columns', () => {
        estimateLayoutPage.estimateLayoutTableComponents();
    });

    it('Creating new estimate from the estimates layout', () => {
        createNewEstimatePage.createNewEstimateFromTheEstimatesLayout();
    });

    it('Navigate back to the estimates layout after creating one estimate', () => {
        navigationHelper.navigateToProjectsPage();
        browser.refresh();
        primaryProjectPage.newTileProjectname.click();
        navigationHelper.navigateToEstimatesPageFromProjectInventory();
    })

    it('Verify that the created estimate is listed in the estimate layout', () => {
        browserWaitHelper.waitForTextToBePresentInElement(estimateLayoutPage.estimateNameList.first().getText(), MyGlobals.estimatesList[1]);
    })

    it('Verify that the modified date of the newly created estimate is updated', () => {
        common.verifyRecordedModifiedDate(estimateLayoutPage.modifiedDateList);
    })

    it('Create another estimate from estimate layout', () => {
        createNewEstimatePage.createNewEstimateFromTheEstimatesLayout();
    })

    it('Navigate back to the estimates layout after creating one estimate', () => {
        navigationHelper.navigateToProjectsPage();
        browser.refresh();
        primaryProjectPage.newTileProjectname.click();
        navigationHelper.navigateToEstimatesPageFromProjectInventory();
    })

    it('Verify that the created estimate is listed in the estimate layout', () => {
        browserWaitHelper.waitForTextToBePresentInElement(estimateLayoutPage.estimateNameList.first().getText(), MyGlobals.estimatesList[2]);
    })

    it('Verify that the modified date of the newly created estimate is updated', () => {
        common.verifyRecordedModifiedDate(estimateLayoutPage.modifiedDateList);
    })

    it("Verify that the estimates list is sorted in ascending order based on estimate name", () => {
        common.sortTable(estimateLayoutPage.estimateNameList, estimateLayoutPage.nameColumnHeader);
    });

    it("Verify that the estimates list is sorted in descending order based on estimate name", () => {
        common.sortTable(estimateLayoutPage.estimateNameList, estimateLayoutPage.nameColumnHeader, "des");
    });

    it("Verify that the estimates list is sorted in ascending order based on last modified", () => {
        common.sortTable(estimateLayoutPage.lastModifiedList, estimateLayoutPage.lastModifiedColumnHeader);
    });

    it("Verify that the estimates list is sorted in descending order based on last modified", () => {
        common.sortTable(estimateLayoutPage.lastModifiedList, estimateLayoutPage.lastModifiedColumnHeader, "des");
    });

    it("Verify that the estimates list is sorted in ascending order based on modified date", () => {
        common.sortTable(estimateLayoutPage.modifiedDateList, estimateLayoutPage.modifiedDateColumnHeader);
    });

    it("Verify that the estimates list is sorted in descending order based on modified date", () => {
        common.sortTable(estimateLayoutPage.modifiedDateList, estimateLayoutPage.modifiedDateColumnHeader, "des");
    });

    it("Verify that the lengthy estimate name gets truncated with ellipsis", () => {
        expect(estimateLayoutPage.estimateNameList.first().getCssValue("text-overflow")).toBe(jsonEstimateLayoutData.truncated.ellipsis)
    })

    it("Single clicking on an estimate line item from estimate layout should change to display its selected state", () => {
        estimateLayoutPage.estimateNameList.last().click();
        expect(estimateLayoutPage.estimateLineItemHighlighted.getCssValue("background-color")).toBe(jsonEstimateLayoutData.highlightedLine.highlight)
    })

});