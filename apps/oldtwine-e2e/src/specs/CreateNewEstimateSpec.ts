import { browser } from 'protractor';
import { LoginPage } from '../pageObjects/loginPage'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { CreateNewEstimatePage } from '../pageObjects/createNewEstimatePage';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { PrimaryProjectPage } from '../pageObjects/primaryProjectPage';
import { EstimateLayoutPage } from '../pageObjects/estimateLayoutPage';


const params = browser.params;
const loginPage = new LoginPage();
const dashboardPage = new DashboardPage();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();
const primaryProjectPage = new PrimaryProjectPage();
const estimateLayoutPage = new EstimateLayoutPage();
const createNewEstimatePage = new CreateNewEstimatePage();


const jsonCreateNewEstimateData = require('../testData/createNewEstimateData.json')


describe('Create new estimate validation', () => {
    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    })

    it('Click projects from left navigation panel to navigate to all projects page', () => {
        navigationHelper.navigateToProjectsPage();
    });

    it('Verify that the user is able to create a new project from primary projects Page', () => {
        primaryProjectPage.createNewProjectWithDynamicNameFromPrimaryProjectsPage();
    });

    it('Verify that the user is able to navigate to estimates from project inventory page', () => {
        navigationHelper.navigateToEstimatesPageFromProjectInventory();
    });

    it('Verify that the estimate creation wizard is displayed upon selecting estimate from the add drop down', () => {
        estimateLayoutPage.addButton.click();
        estimateLayoutPage.estimateOption.click();
        browserWaitHelper.waitForTextToBePresentInElement(createNewEstimatePage.page1Header, jsonCreateNewEstimateData.createNewEstimatePage1.headerTextPage1)
    });

    it('Verify the presence of estimate creation wizard step indicator', () => {
        expect(createNewEstimatePage.stepIndicator.isDisplayed()).toBeTruthy();
    });

    it('Verify that the user is able to enter an estimate name into estimate name text box', () => {
        createNewEstimatePage.enterDynamicValueIntoEstimateNameTextBox();
    })

    it('Verify that the user is able to navigate to estimate creation wizard 2 by clicking on the next button', () => {
        createNewEstimatePage.nextButton.click();
        browserWaitHelper.waitForTextToBePresentInElement(createNewEstimatePage.page2Header, jsonCreateNewEstimateData.createNewEstimatePage2.headerTextPage2)
        browserWaitHelper.waitForElement(createNewEstimatePage.page2Header);
    });

    it('Verify the presence of estimate creation wizard step indicator', () => {
        expect(createNewEstimatePage.stepIndicator.isDisplayed()).toBeTruthy();
    });

    it('Verify that the user is able to create an estimate by clicking on the create button', () => {
        createNewEstimatePage.createButton.click();
    });



});