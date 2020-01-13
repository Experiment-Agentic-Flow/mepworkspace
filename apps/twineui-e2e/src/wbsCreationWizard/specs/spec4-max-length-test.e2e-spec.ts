import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { browser, protractor } from "protractor";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {

  });

  it("Test01 - WBS name field has to accept upto 35 characters", async () => {
    await wbsCreationPage.enterNewWBSName(jsonCommon.textInput.input35Characters);
    expect(await wbsCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - WBS name field must be no more than 35 characters long", async () => {
    await wbsCreationPage.enterNewWBSName(jsonCommon.textInput.input36Characters);
    expect(await wbsCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string", async () => {
    expect(await wbsCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.maxLength35char);
  });

  it("Test04 - Create button should be in the disabled state", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - Keystroke should be stopped upon reaching the max length plus one", async () => {
    expect(await wbsCreationPage.doesKeystrokeStopsOnReachingMaxLengthPlusOne()).toBe(true);
  });

  it("Test06 - On clearing the 36th character max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(wbsCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Ensure that the create button is enabled once the user rectifies the max length error", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});