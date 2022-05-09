import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonSystemLevelTableData = require('../testData/data.json');

describe("Cannot take WBS System-Level Table offline", async () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
  });

  afterAll(async () => {
    await systemLevelTablePage.clickOkButtonOnCantTakeWBSOfflineModal();
    await systemLevelTablePage.collapseWBS();
  });

  it("Test01 - Verify the title of Cannot take WBS System-Level Table offline prompt", async () => {
    expect(await systemLevelTablePage.getCantTakeWBSOfflineModalTitle()).toBe(jsonSystemLevelTableData.cantTakeWBSOffline.title);
  });

  it("Test02 - Verify the description of Cannot take WBS System-Level Table offline prompt", async () => {
    expect(await systemLevelTablePage.getCantTakeWBSOfflineModalDescription()).toBe(jsonSystemLevelTableData.cantTakeWBSOffline.description);
  });
  
})