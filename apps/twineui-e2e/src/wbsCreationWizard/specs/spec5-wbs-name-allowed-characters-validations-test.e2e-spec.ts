import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { browser, protractor } from "protractor";
import { WBSGlobals } from "../../globals/wbs-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Allowed characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Leading and trailing spaces should be trimmed from the WBS name field", async () => {
    await browser.sleep(3000);
    await wbsCreationPage.editWBSName(jsonCommon.textInput.leadingTrailingSpace);
    expect(await WBSGlobals.wbsName).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - WBS name field should accept alphanumeric characters", async () => {
    await wbsCreationPage.enterNewWBSName(generateUniqueName(35, "alphanumeric"));
    expect(await wbsCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - WBS name field should accept all the special characters", async () => {
    await wbsCreationPage.enterNewWBSName(jsonCommon.textInput.specialCharacters);
    expect(await wbsCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

});