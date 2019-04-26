import { by, element, browser, protractor } from 'protractor';
import { LoginPage } from '../pageObjects/loginPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { Common } from '../utils/common.util';
import { DashboardPage } from '../pageObjects/dashboardPage';
import { CreateNewProject } from '../pageObjects/createNewProjectPage';


const loginPage = new LoginPage();
const params = browser.params;
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const dashboardPage = new DashboardPage();
const createNewProject = new CreateNewProject();


const jsonDashboard = require('../testData/dashboardData.json')

describe('Quick Access Menu Validation', () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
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

    // it('Verify that all the Quick Access Menu dropdown options are in enabled state', () => {
    //     quickAccessMenu.dropdownmenu.click();

    //     expect(element(by.css("#bsdropdown-route-item-Estimate")).isElementPresent).toBeFalsy;
    //     quickAccessMenu.dropdownitems.each((item) => {
    //         expect(item.isEnabled()).toBeTruthy();
    //     });
    //     quickAccessMenu.dropdownmenu.click();
    // });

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
        browser.sleep(20000)
    });

    // it('Verify that estimate creation wizard is displayed upon clicking on the menu item - Estimate',()=>{
    //     dashboardPage.dropdownmenu.click();
    //     dashboardPage.estimate.click();
    //     dashboardPage.project.sendKeys(protractor.Key.ESCAPE);
    // });

    // it('Verify that the user is able open project creation wizard in new tab upon selecting open in new tab',()=>{
    //     dashboardPage.dropdownmenu.click();
    //     dashboardPage.project.sendKeys(protractor.Key.CONTROL , protractor.Key.ENTER);
    //     browser.sleep(2000);
    // });

    // it('Verify that the user is able open estimate creation wizard in new tab upon selecting open in new tab',()=>{
    //     dashboardPage.dropdownmenu.click();
    //     dashboardPage.estimate.sendKeys(protractor.Key.CONTROL,protractor.Key.ENTER);
    // })
});

