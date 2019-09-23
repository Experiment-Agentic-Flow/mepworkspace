import { NavigationHelper } from "../utils/navigationHelper.util";
import { Common } from "../utils/common.util";
import { Libraries } from "../pageObjects/librariesPage";
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { browser } from "protractor";
import { LoginPage } from "../pageObjects/loginPage";
import { DashboardPage } from "../pageObjects/dashboardPage";
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";


const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const params = browser.params;
const loginPage = new LoginPage();
const libraries = new Libraries();
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const dashboardPage = new DashboardPage();
const itemsAssemblies = new ItemsAssemblies();

const jsonLogin = require('../testData/loginData.json')
const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const jsonCostLibraryItem = require('../testData/costLibraryItemData.json');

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

    it("Verify that clicking on new library button displays the drop down options", () => {
        common.clickOnElement(libraries.newLibraryButton);
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    });

    it("Verify that selecting start from scratch from new library drop down list should navigate to cost library creation wizard", () => {
        common.clickOnElement(libraries.startFromScratchOption);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    })

    it("Verify that the user is able to navigate to wizard 2 by clicking on next button", () => {
        costLibraryCreationWizard.clickOnNextButton();
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page2Title);
    })

    it("Verify that the user is able to enter a valid cost library name", () => {
        costLibraryCreationWizard.enterDynamicValueIntoCLNameField();
    })

    it("Verify that clicking on the create button should navigate to items and assemblies page", () => {
        costLibraryCreationWizard.clickOnCreateButton();
        browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.costLibrariesLink, jsonSystemLevelTable.systemLevelTableComponents.sectionheader1);
    })

    it("Verify the presence of page header", () => {
        expect(itemsAssemblies.costLibrarySystemLevelTablesHeader.getText()).toBe(jsonCostLibraryItem.header.pageHeader);
    })

    it("Verify the presence of breadcrumb",()=>{
        expect(itemsAssemblies.costLibraryLink.getText()).toBe(jsonCostLibraryItem.breadcrumb.costLibrary);
    })

    it("Verify the name of the cost library that the user is currently in",()=>{
        expect(itemsAssemblies.costLibraryName.getText()).toBe(MyGlobals.newCLName);
    })

    it("Verify the presence of gear, grid/form view and filter icons",()=>{
        itemsAssemblies.verifyThePresenceOfGearTileViewFilterIcons();
    })

    it("Verify that the tooltip is displayed upon hovering over an icon",()=>{
        itemsAssemblies.verifyThePresenceOfTooltipOnHover();
    })

    it("Verify that the user is able to navigate to libraries landing page by clicking on the cost libraries breadcrumb",()=>{
        itemsAssemblies.costLibraryLink.click();
        expect(libraries.costLibrarySectionHeader.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.sectionheader1);
    })
});