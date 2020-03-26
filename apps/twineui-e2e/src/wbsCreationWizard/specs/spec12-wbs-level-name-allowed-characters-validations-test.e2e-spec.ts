import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser } from "protractor";
import { WBSGlobals } from "../../globals/wbs-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe("WBS level name text input field allowed characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Leading and trailing spaces should be trimmed from a WBS level name text input field", async () => {
    await browser.sleep(3000);
    await wbsCreationPage.editAWBSLevelNameTextInputField(0, jsonCommon.textInput.leadingTrailingSpace);
    expect(await wbsCreationPage.getWBSLevelNameValue(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - WBS level name text input field should accept alphanumeric characters", async () => {
    await wbsCreationPage.enterWBSLevelNameValue(0, generateUniqueName(35, "alphanumeric"));
    await console.log(wbsCreationPage.getWBSLevelNameValue(0));
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test03 - WBS level name field should accept all the special characters", async () => {
    await wbsCreationPage.enterWBSLevelNameValue(0, jsonCommon.textInput.specialCharacters);
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomBlue(0)).toBe(true);
  });

});