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
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { AsyncResource } from "async_hooks";
import { async } from "q";

const jsonCommon = require('../../common/testData/data.json');

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const navigateToCLUtil = new NavigateToCLUtil();
const itemsPage = new ItemsPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();


describe("Cannot delete WBS hierarchy", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 2, 1);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing(WBSGlobals.wbsName);
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.clickWBSTab();
    await itemsPage.attributeACLItemToWBS(WBSGlobals.wbsName, 3, 2);
  });

  beforeEach(async () => {
    await itemsPage.clickBreadCrumb();
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.clickAWBSTable(WBSGlobals.wbsName);
    await wbsItemsPage.clickWBSHierarchyMoreDeleteOption(0);
  });

  afterEach(async () => {
    await wbsItemsPage.clickOkButtonOnTheCantDeleteWBSHierarchyModal();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.clickExpandCollapseIcon(0);
    await itemsPage.clickWBSTab();
    await itemsPage.attributeACLItemToWBS(WBSGlobals.wbsName, 1, 1);
  })

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should not be allowed to delete a WBS hierarchy level which is currently being referenced by a Cost library item", async () => {
    expect(await wbsItemsPage.isCannotDeleteWBSHierarchyModalDisplayed()).toBe(true);
  });

  it("Test02 - Unassociated WBS's can able to delete", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await wbsItemsPage.clickWBSHierarchyDeleteConfModalDeleteButton();
    expect(await wbsItemsPage.retrieveCount()).toBe(1);
  });

});