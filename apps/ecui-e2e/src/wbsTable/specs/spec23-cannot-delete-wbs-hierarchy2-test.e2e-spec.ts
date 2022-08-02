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
import { RemoveCostCenterOrWBS } from "../../itemsPage/utils/remove-cost-center-wbs-chip-from-settings-panel-of-a-library-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";

const jsonCommon = require('../../common/testData/data.json');
const removeCostCenterOrWBS = new RemoveCostCenterOrWBS();

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const navigateToCLUtil = new NavigateToCLUtil();
const itemsPage = new ItemsPage();

describe("WBS Hierarchy associated with CL Delete validation 2", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 1, 1);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing(WBSGlobals.wbsName);
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.clickWBSTab();
    await itemsPage.addWBSAttributeToACLItem(WBSGlobals.wbsName, 3, 1);
    await itemsPage.clickLibrariesBreadCrumb();
  });

  beforeEach(async () => {
    await removeCostCenterOrWBS.removeCCOrWBSFromTheSettingsPanelOfANewlyCreatedCL(WBSGlobals.wbsName);
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.clickAWBSTable(WBSGlobals.wbsName);
    await wbsItemsPage.clickWBSHierarchyMoreDeleteOption(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be allowed to delete a WBS hierarchy after removing the respective WBS from the settings panel of the CL to which the WBS was associated", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await wbsItemsPage.clickWBSHierarchyDeleteConfModalDeleteButton();
    expect(await wbsItemsPage.retrieveCount()).toBe(1);
  });

});