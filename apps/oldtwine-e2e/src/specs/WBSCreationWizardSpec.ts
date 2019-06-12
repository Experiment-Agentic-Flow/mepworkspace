import { browser, protractor } from 'protractor'
import { SystemLevelTables } from '../pageObjects/systemLevelTable';
import { WBSCreationWizard } from '../pageObjects/wBSCreationWizardPage';
import { DashboardPage } from '../pageObjects/dashboardPage'
import { LoginPage } from '../pageObjects/loginPage';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { Common } from '../utils/common.util';
import { Libraries } from "../pageObjects/librariesPage";
import { NavigationHelper } from '../utils/navigationHelper.util';

const loginPage = new LoginPage();
const jsonCommon = require('../testData/commonData.json')
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json')
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const jsonWBSCreationWizard = require('../testData/wBSCreationWizardData.json');

const navigationHelper = new NavigationHelper();
const libraries = new Libraries();
const systemLevelTables = new SystemLevelTables();
const params = browser.params;
const common = new Common();
const dashboardPage = new DashboardPage();
const browserWaitHelper = new BrowserWaitHelper();
const wbsCreationWizard = new WBSCreationWizard();

describe('System Level Table', () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed()).toBeTruthy();
    });

    it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
        navigationHelper.navigateToCostLibrariesPage();
      });

    it("Verify that clicking on NEW TABLE button displays the drop down options", () => {
        common.clickOnElement(systemLevelTables.newTableButton);
        expect(systemLevelTables.newTableDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard screen 1", () => {
        common.clickOnElement(systemLevelTables.newTableDropDownListItems.first());
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    })

    it('Verify that the UX of step indicator in WBS creation wizard screen 1', () => {
        expect(wbsCreationWizard.stepIndicator.isDisplayed()).toBeTruthy();
        common.retrieveColor(wbsCreationWizard.stepIndicatorCircleIcon.first(), "fill", jsonWBSCreationWizard.colourCodeRgb.stepIndicatorSelectedState, jsonWBSCreationWizard.colourCodeRgba.stepIndicatorSelectedState);
        common.retrieveColor(wbsCreationWizard.stepIndicatorCircleIcon.last(), "fill", jsonWBSCreationWizard.colourCodeRgb.stepIndicatorDeselectedState, jsonWBSCreationWizard.colourCodeRgba.stepIndicatorDeselectedState);
    });

    it("By default, next button should be in enabled state", () => {
        expect(wbsCreationWizard.nextButton.isEnabled()).toBeTruthy();
        common.retrieveColor(wbsCreationWizard.nextButton, "background-color", jsonWBSCreationWizard.colourCodeRgb.nextButtonEnabledState, jsonWBSCreationWizard.colourCodeRgba.nextButtonEnabledState)
    })

    it("User should be able to close the WBS creation wizard by clicking on Esc button and libraries landing page should be displayed", () => {
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.escText, jsonCommon.buttonText.esc);
        common.clickOnElement(wbsCreationWizard.escIcon);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
    })

    it("Verify that clicking on NEW TABLE button displays the drop down options", () => {
        common.clickOnElement(systemLevelTables.newTableButton);
        expect(systemLevelTables.newTableDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard screen 1", () => {
        common.clickOnElement(systemLevelTables.newTableDropDownListItems.first());
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    })

    it("User should be able to close the WBS creation wizard by shifting focus to Esc button and hitting ENTER on it", () => {
        wbsCreationWizard.escText.sendKeys(protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
    })

    it("Verify that clicking on NEW TABLE button displays the drop down options", () => {
        common.clickOnElement(systemLevelTables.newTableButton);
        expect(systemLevelTables.newTableDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard screen 1", () => {
        common.clickOnElement(systemLevelTables.newTableDropDownListItems.first());
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    })

    it("User should be able to close the WBS creation wizard by shifting focus to Esc button and hitting SPACE on it", () => {
        wbsCreationWizard.escText.sendKeys(protractor.Key.SPACE);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
    })

    it("Verify that clicking on NEW TABLE button displays the drop down options", () => {
        common.mouseMove(systemLevelTables.tableRow8);
        common.clickOnElement(systemLevelTables.newTableButton);
        expect(systemLevelTables.newTableDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard screen 1", () => {
        common.clickOnElement(systemLevelTables.newTableDropDownListItems.first());
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    })

    it("Verify the UX of Create From Template option", () => {
        expect(wbsCreationWizard.createFromTemplateRadioButton.isDisplayed()).toBeTruthy();
        expect(wbsCreationWizard.createFromTemplateText.getText()).toBe(jsonWBSCreationWizard.expectedText.createFromTemplate);
        expect(wbsCreationWizard.createFromTemplateHintText.getText()).toBe(jsonWBSCreationWizard.hintText.createFromTemplate);
    })

    it("Verify the UX of Import Existing WBS Table option", () => {
        expect(wbsCreationWizard.importExistingWBSTableRadioButton.isDisplayed()).toBeTruthy();
        expect(wbsCreationWizard.importExistingWBSTableText.getText()).toBe(jsonWBSCreationWizard.expectedText.importExistingWBSTable);
        expect(wbsCreationWizard.importExistingWBSTableHintText.getText()).toBe(jsonWBSCreationWizard.hintText.importExistingWBSTable);
    })

    it("Verify the UX of Create Your Own option", () => {
        expect(wbsCreationWizard.createYourOwnRadioButton.isDisplayed()).toBeTruthy();
        expect(wbsCreationWizard.createYourOwnText.getText()).toBe(jsonWBSCreationWizard.expectedText.createYourOwn);
        expect(wbsCreationWizard.createYourOwnHintText.getText()).toBe(jsonWBSCreationWizard.hintText.createYourOwn);
    })

    it("By default, Create Your Own option should be in selected and other options should be in deselected state", () => {
        common.retrieveColor(wbsCreationWizard.createYourOwnRadioButton, "color", jsonWBSCreationWizard.colourCodeRgb.radioButtonSelectedState, jsonWBSCreationWizard.colourCodeRgba.radioButtonSelectedState);
        common.retrieveColor(wbsCreationWizard.importExistingWBSTableRadioButton, "color", jsonWBSCreationWizard.colourCodeRgb.radioButtonDeselectedState, jsonWBSCreationWizard.colourCodeRgba.radioButtonDeselectedState);
        common.retrieveColor(wbsCreationWizard.createFromTemplateRadioButton, "color", jsonWBSCreationWizard.colourCodeRgb.radioButtonDeselectedState, jsonWBSCreationWizard.colourCodeRgba.radioButtonDeselectedState);
    })
})