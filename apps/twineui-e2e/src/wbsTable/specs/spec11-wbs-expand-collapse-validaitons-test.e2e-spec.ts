import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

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
    await wbsItemsPage.addMultipleChildrenUnderAParentLevel(1, 3);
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
});