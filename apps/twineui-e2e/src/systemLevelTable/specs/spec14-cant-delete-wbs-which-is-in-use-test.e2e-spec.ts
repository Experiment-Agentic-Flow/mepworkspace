import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costLibraryCardsPage = new CostLibraryCardsPage();

describe("Cannot delete WBS which is in use", () => {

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
    await systemLevelTablePage.clickOkButtonOnCantDeleteWBSModal();
    await systemLevelTablePage.enableWBSTableSharingIfTheWBSIsNotYetShared(2);
    await costLibraryCardsPage.enableLibrarySharingIfTheLibraryIsNotYetShared(1);
  });

  afterAll(async () => {
    await systemLevelTablePage.collapseWBS();
  });

  it("Test01 - The user cannot delete an online WBS if it is currently being used by a cost library which is marked online", async () => {
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.pressEnterKeyWhenWBSMoreDeleteHasTabFocus(2);
    expect(await systemLevelTablePage.isCantDeleteWBSModalDisplayed()).toBe(true);
  });

  it("Test02 - The user cannot delete an online WBS if it is currently being used by a cost library which is marked offline", async () => {
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    await systemLevelTablePage.pressEnterKeyWhenWBSMoreDeleteHasTabFocus(2);
    expect(await systemLevelTablePage.isCantDeleteWBSModalDisplayed()).toBe(true);
  });

  it("Test03 - The user cannot delete an offline WBS if it is currently being used by a cost library which is marked offline", async () => {
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
    await systemLevelTablePage.pressEnterKeyWhenWBSMoreDeleteHasTabFocus(2);
    expect(await systemLevelTablePage.isCantDeleteWBSModalDisplayed()).toBe(true);
  });

  it("Test04 - The user cannot delete an offline WBS if it is currently being used by a cost library which is marked online", async () => {
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    await systemLevelTablePage.pressEnterKeyWhenWBSMoreDeleteHasTabFocus(2);
    expect(await systemLevelTablePage.isCantDeleteWBSModalDisplayed()).toBe(true);
  });
  

})