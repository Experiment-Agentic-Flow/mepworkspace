import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { WBSGlobals } from "../../globals/wbs-global";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";


const jsonWBSItemsData = require('../testData/data.json');

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const systemLevelTablePage = new SystemLevelTablePage();


describe("WBS Hierarchy Can not Delete modal validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndCLAndassignWBSToAnItem();
    await systemLevelTablePage.expandWBS();
  });

  afterAll(async () => {
    await wbsItemsPage.clickOkButtonOnTheCantDeleteWBSHierarchyModal();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking the more-delete option should display the Cant Delete Modal", async () => {
    await systemLevelTablePage.clickAWBSTable(WBSGlobals.wbsName);
    await wbsItemsPage.clickWBSHierarchyMoreButton(0);
    await wbsItemsPage.clickWBSHierarchyMoreDeleteOption(0);
    await browser.sleep(1000);
    expect(await wbsItemsPage.isCanNotDeleteWBSHierarchyModalDisplayed()).toBe(true);
  });

  it("Test02 - Verify the title of Cant Delete WBS Hierarchy dialog box", async () => {
    expect(await wbsItemsPage.getCantDeleteWBSModalTitle()).toBe(jsonWBSItemsData.cantDeleteWBS.title);
  });

  it("Test03 - Verify the description of Confirm Delete WBS Hierarchy dialog box", async () => {
    expect(await wbsItemsPage.getCantDeleteWBSModalDescription()).toBe(jsonWBSItemsData.cantDeleteWBS.description);
  });

  it("Test04 - Ok button on the Cant delete WBS dialog box should be in the enable state", async () => {
    expect(await wbsItemsPage.isOkButtonOnTheCantDeleteWBSHierarchyModalEnabled()).toBe(true);
  });

});