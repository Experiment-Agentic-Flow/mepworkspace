import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { WBSItemsPage } from "../../wbsTable/pages/wbs-items.page";
import { SystemLevelTablePage } from "../pages/system-level-table.page";

const createNewWBSUtil = new CreateNewWBSUtil();
const wbsItemsPage = new WBSItemsPage();
const systemLevelTablePage = new SystemLevelTablePage();

describe("WBS Table more menu fundamental validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewWBSUtil.createNewWBS(3);
    await wbsItemsPage.clickBreadcrumb();
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking the more button should display the more menu", async () => {
    await systemLevelTablePage.clickWBSMoreButton(2);
  });
})