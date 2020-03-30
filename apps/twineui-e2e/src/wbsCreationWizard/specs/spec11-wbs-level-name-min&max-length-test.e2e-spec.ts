import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { async } from "q";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe("WBS level name text input field min and max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Make sure that WBS level name text input field has no min length restrictions", async () => {
    await browser.sleep(3000);
    await wbsCreationPage.editAWBSLevelNameTextInputField(0, generateUniqueName(1));
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(0)).toBe(false);
  });

  it("Test02 - WBS level name text input field has to accept upto 35 characters", async () => {
    await wbsCreationPage.enterWBSLevelNameValue(0, generateUniqueName(35));
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test03 - WBS level name text input field must be no more than 35 characters long", async () => {
    await wbsCreationPage.enterWBSLevelNameValue(0, generateUniqueName(200));
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test04 - Verify the max length error string for WBS level name field", async () => {
    expect(await wbsCreationPage.getWBSLevelNameErrorString(0)).toBe(jsonCommon.errorString.maxLength35char);
  });

  it("Test05 - Create button should be in the disabled state when there is a max length error in a WBS level name text input field", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test06 - Keystroke should be stopped upon reaching the max length plus one in WBS level name field", async () => {
    expect(await wbsCreationPage.doesKeystrokeStopsOnReachingMaxLengthPlusOneWBSLevelName(0)).toBe(true);
  });

  it("Test07 - On clearing the 36th character max length error message has to disappear in WBS level name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test08 - Ensure that the create button is enabled once the user rectifies the max length error in WBS level name field", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});