import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { WBSGlobals } from "../../globals/wbs-global";
import { RemoveCostCenterOrWBS } from "../../itemsPage/utils/remove-cost-center-wbs-chip-from-settings-panel-of-a-library-helper.util";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const removeCostCenterOrWBS = new RemoveCostCenterOrWBS();

describe("Delete WBS which is in use by a cost library", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
  });

  beforeEach(async () => {
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
  });

  afterAll(async () => {
    await systemLevelTablePage.collapseWBS();
  });

  it("Test01 - The user can delete an online WBS by deleting the cost library which is consuming the respective WBS", async () => {
    await costLibraryCardsPage.deleteACostLibrary(0);
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.deleteAWBSTable(2);
    expect(await systemLevelTablePage.getListOfWBSesUnderSystemTables()).not.toContain(WBSGlobals.wbsName);
  });

  it("Test02 - The user can delete an online WBS by removing the association from the cost library to which it is associated", async () => {
    await removeCostCenterOrWBS.removeCCOrWBSFromTheSettingsPanelOfANewlyCreatedCL(WBSGlobals.wbsName);
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.deleteAWBSTable(2);
    expect(await systemLevelTablePage.getListOfWBSesUnderSystemTables()).not.toContain(WBSGlobals.wbsName);
  });
  
});