import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { WBSGlobals } from "../../globals/wbs-global";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { NavigateToCLUtil } from "../../costLibraryCards/utils/navigation-helper.util";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";

const jsonCommon = require('../../common/testData/data.json');

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const navigateToCLUtil = new NavigateToCLUtil();
const itemsPage = new ItemsPage();


describe("WBS Hierarchy associated with CL Delete validation 1", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndCLAndassignWBSToAnItem();
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.clickAWBSTable(WBSGlobals.wbsName);
    await browser.sleep(2000);
  });

  afterEach(async () => {
    await wbsItemsPage.clickOkButtonOnTheCantDeleteWBSHierarchyModal();
    await leftNavigationPage.selectCostLibrariesFromLeftNav(); 
  })

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Associated WBS's can not able to delete", async () => {
    await wbsItemsPage.clickWBSHierarchyMoreButton(0);
    await wbsItemsPage.clickWBSHierarchyMoreDeleteOption(0);
    await browser.sleep(2000);
    expect(await wbsItemsPage.isCanNotDeleteWBSHierarchyModalDisplayed()).toBe(true);
  });

  it("Test02 - Unassociated WBS's can able to delete", async () => {
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.unassignWBSsToAnItem(0);
    await itemsPage.clickBreadCrumb();
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.clickAWBSTable(WBSGlobals.wbsName);
    await wbsItemsPage.clickWBSHierarchyMoreButton(0);
    await wbsItemsPage.clickWBSHierarchyMoreDeleteOption(0);
    await browser.sleep(1000);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await wbsItemsPage.clickWBSHierarchyDeleteConfModalDeleteButton();
    expect(await wbsItemsPage.retrieveCount()).toBe(1);
  });

});