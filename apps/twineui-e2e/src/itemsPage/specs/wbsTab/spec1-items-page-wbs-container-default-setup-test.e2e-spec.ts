import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "apps/twineui-e2e/src/common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "apps/twineui-e2e/src/costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "apps/twineui-e2e/src/systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "apps/twineui-e2e/src/wbsCreationWizard/utils/create-wbs-helper.util";
import { SystemLevelTablePage } from "apps/twineui-e2e/src/systemLevelTable/pages/system-level-table.page";
import { CreateNewLibraryUtil } from "apps/twineui-e2e/src/costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { SLTGlobals } from "apps/twineui-e2e/src/globals/system-level-table-global";

const deleteAllLibrariesUtil  = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const systemLevelTablePage = new SystemLevelTablePage();

describe("WBS container and WBS Tab default setup", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    // await systemLevelTablePage.getListOfOnlineWBSTables();
    // await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
  });

  afterAll(async () => {

  });

  it("Test01 - WBS chips selected during the creation of CL should be displayed in the WBS container", async () => {
    const wbsChipsList = await itemsPage.getListOFAddedWBSesFromTheWBSContainer();
    const arrLen = wbsChipsList.length;
    expect(await wbsChipsList[arrLen-1]).toBe(SLTGlobals.onlineWBSTables[0]);
  });

  it("Test02 - WBS")
});