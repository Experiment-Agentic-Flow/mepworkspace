import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { NavigateToSLTFromWBSUtil } from "../../wbsTable/util/navigation-helper.util";
import { browser } from "protractor";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { WBSGlobals } from "../../globals/wbs-global";
import { WBSItemsPage } from "../../wbsTable/pages/wbs-items.page";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const navigateToSLTFromWBSUtil = new NavigateToSLTFromWBSUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const wbsItemsPage = new WBSItemsPage();

const jsonSystemLevelTableData = require('../testData/data.json');

describe("Not in use WBS online/offline validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(3);
    await navigateToSLTFromWBSUtil.clickBreadcrumb();
  });

  afterAll(async () => {
    await navigateToSLTFromWBSUtil.clickBreadcrumb();
    await systemLevelTablePage.collapseWBS();
  });

  it("Test01 - By default, the status of the newly created WBS should be Offline", async () => {
    expect(await systemLevelTablePage.isStatusOfAWBSOnline(WBSGlobals.wbsName)).toBe(false);
  });

  it("Test02 - The user can take a WBS online anytime by clicking on the Enable WBS Table Sharing option from the more menu", async () => {
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
    expect(await systemLevelTablePage.isStatusOfAWBSOnline(WBSGlobals.wbsName)).toBe(true);
  });

  it("Test03 - Verify the status change in the settings panel of the appropriate WBS page", async () => {
    await systemLevelTablePage.clickAWBSTable(WBSGlobals.wbsName);
    await wbsItemsPage.clickGearIcon();
    expect(await wbsItemsPage.isWBSTableShared()).toBe(true);
  });

  it("Test04 - The user can take a WBS offline by clicking on the Disable WBS Table Sharing option from the more menu", async () => {
    await navigateToSLTFromWBSUtil.clickBreadcrumb();
    await browser.sleep(2000);
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
    expect(await systemLevelTablePage.isStatusOfAWBSOnline(WBSGlobals.wbsName)).toBe(false);
  });

  it("Test05 - Verify the status change in the settings panel of the appropriate WBS page", async () => {
    await systemLevelTablePage.clickAWBSTable(WBSGlobals.wbsName);
    await wbsItemsPage.clickGearIcon();
    expect(await wbsItemsPage.isWBSTableShared()).toBe(false);
  });

})