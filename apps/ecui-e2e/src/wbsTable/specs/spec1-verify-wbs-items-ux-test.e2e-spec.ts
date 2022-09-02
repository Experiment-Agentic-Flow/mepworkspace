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
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

describe("Verify the UX of WBS Landing Page", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(2);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - By default, Add level button should be in the disabled state", async () => {
    expect(await wbsItemsPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test02 - Ensure that the initial code field has the cursor focus", async () => {
    expect(await wbsItemsPage.isCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Name of WBS from creation wizard should be populated in the breadcrumb", async () => {
    expect(await wbsItemsPage.getWBSTableNameFromTheBreadcrumb()).toBe(WBSGlobals.wbsName.toUpperCase());
  });

  it("Test04 - Hierarchy levels applied shown under the breadcrumb should match the actual value", async () => {
    expect(await wbsItemsPage.getHierarchyLevelsApplied()).toEqual(WBSGlobals.wbsHierarchyLevels);
  });

  it("Test05 - Expand/Collapse icon for the default level row should not be displayed until the user adds at least one child to it", async () => {
    expect(await wbsItemsPage.isExpandCollapseIconDisplayed(0)).toBe(false);
  });

  it("Test06 - Add level 2 button should not be enabled until the user defines either code or description field", async () => {
    expect(await wbsItemsPage.isAddChildLevelButtonEnabled(0)).toBe(false);
  });

  it("Test07 - Add level 2 button should be enabled only after defining either code or description field ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30) , protractor.Key.TAB, protractor.Key.TAB);
    await browser.sleep(5000);
    expect(await wbsItemsPage.isAddChildLevelButtonEnabled(0)).toBe(true);
  });

  it("Test08 - Expand/Collapse icon for a parent level has to be displayed only when it has at least one child under it ", async () => {
    await wbsItemsPage.clickAddChildLevelButton(0);
    expect(await wbsItemsPage.isExpandCollapseIconDisplayed(0)).toBe(true);
  });

  it("Test09 - Each node should have an option to add a child under it except the leaf node", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30) , protractor.Key.TAB, protractor.Key.TAB);
    await browser.sleep(8000);
    expect(await wbsItemsPage.isAddChildLevelButtonDisplayed(1)).toBe(false);
  });

  it("Test10 - Leaf node should not have expand/collapse icon ", async () => {
    expect(await wbsItemsPage.isExpandCollapseIconDisplayed(1)).toBe(false);
  });


});