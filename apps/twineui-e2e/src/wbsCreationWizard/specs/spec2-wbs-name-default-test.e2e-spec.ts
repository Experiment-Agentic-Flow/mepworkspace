import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { async } from "q";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { WBSGlobals } from "../../globals/wbs-global";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonWBSCreationData = require('../testData/data.json');

describe("WBS name field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - By default, WBS name field should have the cursor focus", async () => {
    expect(await wbsCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - By default, WBS should have a name @smoke", async () => {
    await wbsCreationPage.getWBSName();
    expect(await WBSGlobals.wbsName).toContain(jsonWBSCreationData.expectedText.defaultWBSName);
  });

  it("Test03 - By default, the create button should be in the enabled state @smoke", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});