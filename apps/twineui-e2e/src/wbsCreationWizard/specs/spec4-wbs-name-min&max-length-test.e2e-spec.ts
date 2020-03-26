import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { browser, protractor } from "protractor";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Min & Max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Make sure that WBS name field has no min length restrictions", async () => {
    await browser.sleep(3000);
    await wbsCreationPage.editWBSName(jsonCommon.textInput.singleChar);
    expect(await wbsCreationPage.isNameFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - WBS name field has to accept upto 35 characters", async () => {
    await wbsCreationPage.enterNewWBSName(jsonCommon.textInput.input35Characters);
    expect(await wbsCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - WBS name field must be no more than 35 characters long", async () => {
    await wbsCreationPage.enterNewWBSName(jsonCommon.textInput.input200Characters);
    expect(await wbsCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error string for WBS table name", async () => {
    expect(await wbsCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.maxLength35char);
  });

  it("Test05 - Create button should be in the disabled state when there is a max length error in the WBS name field", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test06 - Keystroke should be stopped upon reaching the max length plus one in WBS name field", async () => {
    expect(await wbsCreationPage.doesKeystrokeStopsOnReachingMaxLengthPlusOneName()).toBe(true);
  });

  it("Test07 - On clearing the 36th character max length error message has to disappear in WBS name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(wbsCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test08 - Ensure that the create button is enabled once the user rectifies the max length error in WBS name field", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});