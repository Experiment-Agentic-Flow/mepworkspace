import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { SystemLevelTablePage } from "../../../systemLevelTable/pages/system-level-table.page";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { WBSGlobals } from "../../../globals/wbs-global";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";

const deleteAllLibrariesUtil  = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const leftNavigationPage = new LeftNavigationPage();

describe("WBS container and WBS Tab default setup", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - WBS chips selected during the creation of CL should be displayed in the WBS container", async () => {
    const wbsChipsList = await itemsPage.getListOFAddedWBSesFromTheWBSContainer();
    const arrLen = await wbsChipsList.length;
    expect(await wbsChipsList[arrLen-1]).toBe(WBSGlobals.wbsName);
  });

  it("Test02 - WBS selected during the creation of CL should be displayed in the WBS tab", async () => {
    await itemsPage.addItem(0);
    const wbses = await itemsPage.getWbsTabLabelTexts();
    const arrLen = await wbses.length;
    expect(await ItemsPageGlobals.wbsTabFieldLabeltexts[arrLen-1]).toBe(WBSGlobals.wbsName);
  });

  it("Test03 - WBS type dropdown labels populated should resemble the WBS type names", async () => {
    expect(await itemsPage.getWBSTypeDropdownLabelsOfGivenWBSTable(WBSGlobals.wbsName)).toEqual(WBSGlobals.wbsLevelNames);
  });

  it("Test04 - By default, WBS type dropdowns should be blank", async () => {
    expect(await itemsPage.isCLItemAssignedToTheGivenWBSTable(WBSGlobals.wbsName)).toBe(false);
  });
  
});