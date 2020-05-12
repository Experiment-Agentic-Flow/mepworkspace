import { browser, protractor } from "protractor";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { WBSGlobals } from "../../globals/wbs-global";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const jsonWBSItemsData = require('../testData/data.json');

const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const createNewWBSUtil = new CreateNewWBSUtil();
const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();

describe("Verify the UX of WBS Landing Page", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(2);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the presence of breadcrumb", async () => {
    expect(await wbsItemsPage.getBreadcrumbText()).toBe(jsonWBSItemsData.expectedText.breadcrumbText);
  });

  it("Test02 - Verify the presence of gear icon", async () => {
    expect(await wbsItemsPage.isGearIconDisplayed()).toBe(true);
  });

  it("Test03 - Verify the presence of add level button", async () => {
    expect(await wbsItemsPage.isAddLevelButtonDisplayed()).toBe(true);
  });

  it("Test04 - By default, Add level button should be in the disabled state", async () => {
    expect(await wbsItemsPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test05 - Verify the add level button text", async () => {
    expect(await wbsItemsPage.getAddLevelButtonText()).toBe(jsonWBSItemsData.expectedText.addLevelButtonText);
  });

  it("Test06 - Verify the code column header text", async () => {
    expect(await wbsItemsPage.getWBSItemCodeColumnHeaderText()).toBe(jsonWBSItemsData.expectedText.codeColumnHeader);
  });

  it("Test07 - Verify the description column header text", async () => {
    expect(await wbsItemsPage.getWBSItemDescriptionColumnHeaderText()).toBe(jsonWBSItemsData.expectedText.descriptionColumnHeader);
  });

  it("Test08 - Ensure that the initial code field has the cursor focus", async () => {
    expect(await wbsItemsPage.IsCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test09 - Name of WBS from creation wizard should be populated in the breadcrumb", async () => {
    expect(await wbsItemsPage.getWBSTableNameFromTheBreadcrumb()).toBe(WBSGlobals.wbsName.toUpperCase());
  });

  it("Test10 - Hierarchy levels applied shown under the breadcrumb should match the actual value", async () => {
    expect(await wbsItemsPage.getHierarchyLevelsApplied()).toEqual(WBSGlobals.wbsHierarchyLevels);
  });

  it("Test11 - Expand/Collapse icon for the default level row should not be displayed until the user adds at least one child to it", async () => {
    expect(await wbsItemsPage.isExpandCollapseIconDisplayed(0)).toBe(false);
  });

  it("Test12 - Add level 2 button should be enabled only after defining either code or description field ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30) , protractor.Key.TAB, protractor.Key.TAB);
    await browser.sleep(8000);
    expect(await wbsItemsPage.isAddChildLevelButtonEnabled(0)).toBe(false);
  });

  it("Test13 - Expand/Collapse icon for a parent level has to be displayed only when it has at least one child under it ", async () => {
    await wbsItemsPage.clickLevelN(0);
    expect(await wbsItemsPage.isExpandCollapseIconDisplayed(0)).toBe(true);
  });

  it("Test14 - Each node should have an option to add a child under it except the leaf node", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30) , protractor.Key.TAB, protractor.Key.TAB);
    await browser.sleep(8000);
    expect(await wbsItemsPage.isAddChildLevelButtonDisplayed(1)).toBe(false);
  });

  it("Test15 - Leaf node should not have expand/collapse icon ", async () => {
    expect(await wbsItemsPage.isExpandCollapseIconDisplayed(1)).toBe(false);
  });


});