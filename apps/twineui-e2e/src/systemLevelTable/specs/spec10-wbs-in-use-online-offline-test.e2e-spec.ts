import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { WBSGlobals } from "../../globals/wbs-global";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { RemoveCostCenterOrWBS } from "../../itemsPage/utils/remove-cost-center-wbs-chip-from-settings-panel-of-a-library-helper.util";
import { browser } from "protractor";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const costLibraryCardsPage = new CostLibraryCardsPage();
const systemLevelTablePage = new SystemLevelTablePage();
const removeCostCenterOrWBS = new RemoveCostCenterOrWBS();

describe("WBS in use online/offline validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
  });

  beforeEach(async () => {
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
  });

  afterEach(async () => {
    await systemLevelTablePage.clickOkButtonOnCantTakeWBSOfflineModal();
    await systemLevelTablePage.enableWBSTableSharingIfTheWBSIsNotYetShared(2);
    await costLibraryCardsPage.enableLibrarySharingIfTheLibraryIsNotYetShared(1);
  });

  afterAll(async () => {
    await systemLevelTablePage.collapseWBS();
  });

  it("Test01 - The user cannot take a WBS offline only when it is currently being used by a Cost Library which is marked online", async () => {
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
    expect(await systemLevelTablePage.isCantTakeWBSOfflineModalDisplayed()).toBe(true);
  });

  it("Test02 - The user can take a WBS offline by deleting the cost library which is consuming the respective WBS", async () => {
    await costLibraryCardsPage.deleteACostLibrary(0);
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
    expect(await systemLevelTablePage.isStatusOfAWBSOnline(WBSGlobals.wbsName)).toBe(false);
  });

  it("Test03 - The user can take a WBS offline when it is currently being used by a Cost Library which is marked offline", async () => {
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
    await browser.sleep(1500);
    expect(await systemLevelTablePage.isStatusOfAWBSOnline(WBSGlobals.wbsName)).toBe(false);
  });

  it("Test04 - The user can also take a WBS offline by removing the association from the cost library to which it is associated", async () => {
    await removeCostCenterOrWBS.removeCCOrWBSFromTheSettingsPanelOfANewlyCreatedCL(WBSGlobals.wbsName);
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
    expect(await systemLevelTablePage.isStatusOfAWBSOnline(WBSGlobals.wbsName)).toBe(false);
  });

  it("Test05 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    await systemLevelTablePage.expandWBS();
    expect(await systemLevelTablePage.isStatusOfAWBSOnline(WBSGlobals.wbsName)).toBe(false);
  });

});