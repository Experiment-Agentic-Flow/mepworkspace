import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { async } from "q";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { WBSItemsPage } from "../../wbsTable/pages/wbs-items.page";
import { WBSGlobals } from "../../globals/wbs-global";
import { NavigateToSLTFromWBSUtil } from "../../wbsTable/util/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();
const wbsItemsPage = new WBSItemsPage();
const navigateToSLTFromWBSUtil = new NavigateToSLTFromWBSUtil();

const jsonCommon = require('../../common/testData/data.json');

describe("Create button validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {
    await navigateToSLTFromWBSUtil.clickBreadcrumb();
  });

  it("Test01 - Verify the create button text", async () => {
    expect(await wbsCreationPage.getCreateButtonText()).toBe(jsonCommon.buttonText.create);
  });

  it("Test02 - Clicking the create button should take the user to WBS landing page @smoke", async () => {
    await wbsCreationPage.getWBSName();
    await wbsCreationPage.clickCreateButton();
    expect(await wbsItemsPage.getWBSTableNameFromTheBreadcrumb()).toBe(WBSGlobals.wbsName.toLocaleUpperCase());
  });
});