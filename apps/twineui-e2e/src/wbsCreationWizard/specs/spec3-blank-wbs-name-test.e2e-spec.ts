import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Blank WBS name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Upon clearing the WBS name no error message should be displayed @smoke", async () => {
    await browser.sleep(3000);
    await wbsCreationPage.clearTheWBSName();
    expect(await wbsCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - The user should not be allowed to tab out from the WBS name field by leaving it blank @smoke", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the error message thrown for mandatory field", async () => {
    expect(await wbsCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test04 - Create button should be in the disabled state when there is an error in the WBS name field @smoke", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

});