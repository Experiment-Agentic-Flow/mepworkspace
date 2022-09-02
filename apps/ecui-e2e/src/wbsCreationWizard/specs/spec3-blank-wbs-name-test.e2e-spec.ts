import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Blank WBS name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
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

  it("Test03 - Verify the required field error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await wbsCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test04 - Create button should be in the disabled state when there is an error in the WBS name field @smoke", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - The user should be allowed to access other components in the page when there is an error in the WBS name field", async () => {
    await wbsCreationPage.editWBSHierarchyLevels(7);
    expect(await wbsCreationPage.getWBSLevelNamesTextInputFieldsCount()).toEqual(7);
  });

  it("Test06 - Make sure that the required field error is still retained with the WBS name field even after accessing some other components in the page", async () => {
    expect(await wbsCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test07 - Create button should remain to be in disabled state until the user clears the mandatory field error message", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

});