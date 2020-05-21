import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { ItemsPageGlobals } from "../../../globals/items-page-global";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToCLUtil = new NavigateToCLUtil();
const jsonItems = require('../../../itemsPage/testData/data.json');

describe("cost center chip container expand collapse validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addNewCostCenter(1);
    await itemsPage.addMultipleCostCenterChipsToACostLibrary(7);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be able to view expand/collapse icon when the number of cost centers exceeds the width of the container", async () => {
    expect(await itemsPage.isCCContainerExpandCollapseIconDisplayed()).toBe(true);
  });

  it("Test02 - The user should be able to collapse the cost center container by clicking on the respective expand/collapse icon", async () => {
    await itemsPage.clickCCContainerExpandCollapseIcon();
    expect(await itemsPage.isCCContainerCollapsed()).toBe(true);
  });

  it("Test03 - The user should be able to expand the cost center container by clicking on the respective expand/collapse icon", async () => {
    await itemsPage.clickCCContainerExpandCollapseIcon();
    expect(await itemsPage.isCCContainerExpanded()).toBe(true);
  });

  it("Test04 - Verify whether collapsed cost center container gets expanded when the user clicks the add cost center button", async () => {
    await itemsPage.clickCCContainerExpandCollapseIcon();
    await browser.sleep(2000);
    await itemsPage.clickAddCostCenterButton();
    expect(await itemsPage.isCCContainerExpanded()).toBe(true);
  });

  it("Test05 - Verify whether the user is able to expand/collapse the cost center container when there is an error in the add cost center text input field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(ItemsPageGlobals.costCenterName, protractor.Key.TAB);
    await itemsPage.clickCCContainerExpandCollapseIcon();
    expect(await itemsPage.isCCContainerCollapsed()).toBe(true);
  });
});