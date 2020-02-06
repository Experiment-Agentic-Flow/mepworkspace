import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../utils/delete-all-user-defined-wbses-helper.util";
import { NavigateToSLTFromWBSUtil } from "../../wbsTable/util/navigation-helper.util";
import { browser } from "protractor";
import { async } from "q";

const createNewWBSUtil = new CreateNewWBSUtil();
const navigateToSLTFromWBSUtil = new NavigateToSLTFromWBSUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonSystemLevelTableData = require('../testData/data.json');

describe("WBS Table more menu fundamental validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(3);
    await navigateToSLTFromWBSUtil.clickBreadcrumb();
    await browser.sleep(2000);
  });

  afterEach(async () => {
    await systemLevelTablePage.clickSectionHeader();
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
  });

  afterAll(async () => {
    await systemLevelTablePage.collapseWBS();
  });

  it("Test01 - Verify the content of the more menu when a particular WBS is in the offline state", async () => {
    await systemLevelTablePage.clickWBSMoreButton(2);
    expect(await systemLevelTablePage.getWBSMoreMenuListItems(2)).toEqual(jsonSystemLevelTableData.wbsMoreMenu.offline);
  });

  it("Test02 - Verify the content of the more menu when a particular WBS is in the online state", async () => {
    await systemLevelTablePage.clickWBSMoreButton(2);
    expect(await systemLevelTablePage.getWBSMoreMenuListItems(2)).toEqual(jsonSystemLevelTableData.wbsMoreMenu.online);
  });

})