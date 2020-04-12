import { browser, protractor } from "protractor";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { async } from "q";

const jsonWBSItemsData = require('../testData/data.json');

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

describe("WBS expand collapse validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
    // await wbsItemsPage.addMultipleChildrenUnderAParentLevel(2, 3);
    await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(2, 3, 1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be able to collapse a parent by clicking on the expand/collapse icon", async () => {
    await wbsItemsPage.clickWBSHierarchyExpandCollapseIcon(1);
    expect(await wbsItemsPage.isWBSItemRowExpanded(1)).toBe(false);
  }); 

  it("Test02 - User should be able to expand a parent by clicking on the expand/collapse icon", async () => {
    await wbsItemsPage.clickWBSHierarchyExpandCollapseIcon(1);
    expect(await wbsItemsPage.isWBSItemRowExpanded(1)).toBe(true);
  });
  
  it("Test03 - Existing parent in the expanded state should get collapsed upon adding a new sibling of the same level", async () => {
    await browser.sleep(20000);
    await wbsItemsPage.clickAddLevel1Button();
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30) , protractor.Key.TAB, protractor.Key.TAB);
    expect(await wbsItemsPage.isWBSItemRowExpanded(1)).toBe(false);
  });

  it("Test04 - After adding a new sibling user should be able to expand any parent by clicking on the expand/collapse icon", async () => {
    await wbsItemsPage.clickWBSHierarchyExpandCollapseIcon(1);
    expect(await wbsItemsPage.isWBSItemRowExpanded(1)).toBe(true);
  });

  it("Test05 - Existing root node in the expanded state should get collapsed upon adding a new sibling of the same level", async () => {
    await wbsItemsPage.clickLevelN(1);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30) , protractor.Key.TAB, protractor.Key.TAB);
    expect(await wbsItemsPage.isWBSItemRowExpanded(2)).toBe(false);
  });

  



});