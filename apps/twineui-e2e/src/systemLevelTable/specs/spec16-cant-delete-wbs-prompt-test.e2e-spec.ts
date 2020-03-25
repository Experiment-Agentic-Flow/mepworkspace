import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonSystemLevelTableData = require('../testData/data.json');

describe("Cannot Delete WBS prompt validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
  });

  afterAll(async () => {
    await systemLevelTablePage.clickOkButtonOnCantDeleteWBSModal();
    await systemLevelTablePage.collapseWBS();
  });

  it("Test01 - Verify the title of Cannot Delete WBS System-Level Table prompt", async () => {
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.pressEnterKeyWhenWBSMoreDeleteHasTabFocus(2);
    expect(await systemLevelTablePage.getCantDeleteWBSModalTitle()).toBe(jsonSystemLevelTableData.cantDeleteWBS.title);
  });

  it("Test02 - Verify the description of Cannot Delete WBS System-Level Table prompt", async () => {
    expect(await systemLevelTablePage.getCantDeleteWBSModalDescription()).toBe(jsonSystemLevelTableData.cantDeleteWBS.description);
  });

});