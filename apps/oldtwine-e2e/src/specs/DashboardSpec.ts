import { browser, protractor } from 'protractor';
import { LoginPage } from '../pageObjects/loginPage';
import { Common } from '../utils/common.util';
import { DashboardPage } from '../pageObjects/dashboardPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { CreateNewProject } from '../pageObjects/createNewProjectPage';
import { CreateNewEstimatePage } from '../pageObjects/createNewEstimatePage';

const loginPage = new LoginPage();
const params = browser.params;
const navigationHelper = new NavigationHelper();
const dashboardPage = new DashboardPage();
const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const createNewProject = new CreateNewProject();
const createNewEstimate = new CreateNewEstimatePage();

const jsonDashboard = require('../testData/dashboardData.json')

describe("Verify Dashboard Page", () => {
    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed()).toBeTruthy();
    });

    it("Verify that the dashboard page is loaded", () => {
        expect(dashboardPage.dashboardHeader.getText()).toBe(jsonDashboard.dashboardheaders.english)
    })

    it('Verify that the user can able to open and close the drop down by clicking on QAM', () => {
        dashboardPage.dropdownmenu.click();
        dashboardPage.dropdownmenu.click();
    });

    it('Verify that the user can able to open and close the drop down by hitting "ENTER" key QAM has to focus', () => {
        dashboardPage.dropdownmenu.sendKeys(protractor.Key.ENTER)
        dashboardPage.dropdownmenu.sendKeys(protractor.Key.ENTER)
    });

    it('Verify that the user can able to open and close the drop down by hitting "Space Bar" key QAM has focus', () => {
        dashboardPage.dropdownmenu.sendKeys(protractor.Key.SPACE)
        dashboardPage.dropdownmenu.sendKeys(protractor.Key.SPACE)
    });

    it('Clicking outside the drop down should close the drop down list', () => {
        dashboardPage.dropdownmenu.click();
        dashboardPage.dashboardHeader.click();

    });

    it('Verify the drop down menu item\'s content', () => {
        common.compareDropDownMenuItemsWithExpectedListItems(dashboardPage.dropdownmenu, dashboardPage.dropdownoptions, dashboardPage.dropdownitems, jsonDashboard.quickAccessDropdown.expdditems)
    });

    it('Verify the tab functionality of Quick access menu', () => {
        dashboardPage.dropdownmenu.click();
        dashboardPage.project.sendKeys(protractor.Key.TAB);
        dashboardPage.dropdownmenu.click();
    });

    it('Verify that the user is able to navigate down the drop down list items using arrow down key', () => {
        dashboardPage.dropdownmenu.click();
        dashboardPage.dropdownmenu.sendKeys(protractor.Key.DOWN);
        dashboardPage.project.sendKeys(protractor.Key.ARROW_DOWN);

    })

    it('Verify that the user is able to navigate through the drop-down list items using arrow up key', () => {
        dashboardPage.estimate.sendKeys(protractor.Key.ARROW_UP);
        dashboardPage.dropdownmenu.click();
    });

    it('Verify that project creation wizard is displayed upon clicking on the menu item - Project', () => {
        dashboardPage.dropdownmenu.click();
        dashboardPage.project.click();
        browserWaitHelper.waitForElement(createNewProject.stepIndicator);
        createNewProject.escButton.click();
    });

    it('Verify that estimate creation wizard is displayed upon clicking on the menu item - Estimate', () => {
        dashboardPage.dropdownmenu.click();
        dashboardPage.estimate.click();
        createNewEstimate.escButton.click();
    });

    // it('Verify that the user is able open project creation wizard in new tab upon selecting open in new tab',()=>{
    //     dashboardPage.dropdownmenu.click();
    //     dashboardPage.project.sendKeys(protractor.Key.CONTROL , protractor.Key.ENTER);
    //     browser.sleep(2000);
    // });

    // it('Verify that the user is able open estimate creation wizard in new tab upon selecting open in new tab',()=>{
    //     dashboardPage.dropdownmenu.click();
    //     dashboardPage.estimate.sendKeys(protractor.Key.CONTROL,protractor.Key.ENTER);
    // })

    it("User should be able to navigate to admin portal from dashboard page", () => {
        navigationHelper.navigateToAdminPortal();
    })
}) 