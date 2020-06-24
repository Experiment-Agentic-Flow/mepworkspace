import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { SystemLevelTablePage } from "../../../systemLevelTable/pages/system-level-table.page";
import { SLTGlobals } from "../../../globals/system-level-table-global";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { WBSGlobals } from "../../../globals/wbs-global";
import { NavigateToSLTFromWBSUtil } from "../../../wbsTable/util/navigation-helper.util";

const deleteAllLibrariesUtil  = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const navigateToSLTFromWBSUtil = new NavigateToSLTFromWBSUtil();

describe("Add WBS Button validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewWBSUtil.createNewWBS(3);
    await navigateToSLTFromWBSUtil.clickBreadcrumb();
    await systemLevelTablePage.getListOfOnlineWBSTables();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.clickAddWBSButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Add WBS text input should be displayed when the user clicks the add WBS button", async () => {
    expect(await itemsPage.isAddWBSTextInputDisplayed()).toBe(true);
  });

  it("Test02 - Add WBS suggestion box should contain the list of online WBSes sorted in ascending order", async () => {
    expect(await itemsPage.getAddWBSSuggestions()).toEqual(SLTGlobals.onlineWBSTables);
  });

  it("Test03 - Add WBS suggestion box should contain offline WBSes", async () => {
    expect(await ItemsPageGlobals.addWBSSuggestions).not.toContain(WBSGlobals.wbsName);
  });
});