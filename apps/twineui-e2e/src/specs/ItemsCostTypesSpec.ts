import { NavigationHelper } from "../utils/navigationHelper.util";
import { Common } from "../utils/common.util";
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { browser } from "protractor";
import { LoginPage } from "../pageObjects/loginPage";
import { MyGlobals } from '../../globals';
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";
import { LeftNavigationPanel } from '../pageObjects/leftNavigationPanel';
import { protractor } from "protractor/built/ptor";

const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const params = browser.params;
const loginPage = new LoginPage();
const leftNavigationPanel = new LeftNavigationPanel();
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const itemsAssemblies = new ItemsAssemblies();

const jsonItemsPage = require('../testData/itemsAssembliesData.json')


describe("Verify Items & Assemblies page", () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
    });

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    });

    it("Create a new library by adding a cost center through the cost library creation wizards", () => {
        costLibraryCreationWizard.createNewCostLibraryWithCostCenters();
        browserWaitHelper.waitForTextToBePresentInElement(leftNavigationPanel.librariesLink, jsonItemsPage.expectedText.pageBreadCrumb);
    });

    it("Verify whether cost center displayed in items page match with the one the user added during creation", () => {
        expect(itemsAssemblies.costCenterChips.get(0).getText()).toBe(MyGlobals.cCenterName);
    });

    it('Verify the presence of plus icon in cost centers section', () => {
        expect(itemsAssemblies.costCenterAddIcon.isDisplayed()).toBeTruthy();
    })

    it('Verify that the tooltip is displayed for cost category name on hover', () => {
        expect(itemsAssemblies.costCenterAddIcon.getAttribute("title")).toBe(jsonItemsPage.toolTips.costCenterAddIcon);
    })
})
