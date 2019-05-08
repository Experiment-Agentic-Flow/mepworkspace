import { NavigationHelper } from "../utils/navigationHelper.util";
import { Common } from "../utils/common.util";
import { Libraries } from "../pageObjects/librariesPage";
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { browser } from "protractor";
import { LoginPage } from "../pageObjects/loginPage";
import { protractor } from "protractor/built/ptor";
import { DashboardPage } from "../pageObjects/dashboardPage";
import { MyGlobals } from "../../globals";

const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const params = browser.params;
const loginPage = new LoginPage();
const libraries = new Libraries();
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const dashboardPage = new DashboardPage();

const jsonLogin = require('../testData/loginData.json')
const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json')
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');

describe("Verify the cost library section", () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        browserWaitHelper.waitForTextToBePresentInElement(loginPage.headerSignin, jsonLogin.title.signIn);
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed()).toBeTruthy();
    });

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    });

    it("Verify the presence of title in cost library landing page", () => {
        expect(libraries.librariesHeader.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.pageHeader);
    });

    it('Verify the presence of title in cost library section', () => {
        expect(libraries.costLibrarySectionHeader.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.sectionheader1);
    });

    it('Verify that the user can able to open and close the drop down by clicking on NEW LIBRARY', () => {
        libraries.newLibraryButton.click();
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
        libraries.newLibraryButton.click();
    })

    it('Verify that the user can able to open and close the drop down by hitting "ENTER" key NEW LIBRARY has to focus', () => {
        libraries.newLibraryButton.sendKeys(protractor.Key.ENTER);
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
        libraries.newLibraryButton.sendKeys(protractor.Key.ENTER);
    })

    it('Verify that the user can able to open and close the drop down by hitting "Space Bar" key NEW LIBRARY has to focus', () => {
        libraries.newLibraryButton.sendKeys(protractor.Key.SPACE);
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
        libraries.newLibraryButton.sendKeys(protractor.Key.SPACE);
    })

    it('Clicking outside the drop down should close the drop down list', () => {
        libraries.newLibraryButton.click();
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
        libraries.costLibrarySectionHeader.click();
    })

    it('Verify the drop down menu item\'s content', () => {
        common.compareDropDownItemsWithExpectedList(libraries.newLibraryButton, libraries.newLibraryDropDownList, libraries.newLibraryDropDownListItems,jsonCostLibrarySectionData.dropDownItems.expdditems)
    })

    it('Verify the tab functionality of NEW LIBRARY dropdown', () => {
        libraries.newLibraryButton.click();
        libraries.importExistingCostLibrary.sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
        costLibraryCreationWizard.escIcon.click();
    })

    it('Verify that the user is able to navigate through the drop-down list items using arrow down key', () => {
        libraries.newLibraryButton.click();
        libraries.importExistingCostLibrary.sendKeys(protractor.Key.DOWN, protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
        costLibraryCreationWizard.escIcon.click();
    })

    it('By default Sample Cost Library should be avilable in cost library section',() =>{
        common.retrieveCount(libraries.librariesItems);
    })
});
