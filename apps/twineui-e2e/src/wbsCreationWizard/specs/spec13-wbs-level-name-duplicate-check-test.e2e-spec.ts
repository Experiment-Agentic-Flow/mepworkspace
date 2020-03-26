import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { async } from "q";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { browser, protractor } from "protractor";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonWBSCreationData = require('../testData/data.json');

describe("WBS level name - Duplicate check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
    await wbsCreationPage.addALevel();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Duplicate WBS level names not permitted", async () => {
    await wbsCreationPage.editAWBSLevelNameTextInputField(0, jsonWBSCreationData.expectedText.defaultWBSLevelNames[1]);
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test02 - Verify the duplicate WBS level name error string when the user tries to give a duplicated name to the newly added WBS level", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await wbsCreationPage.getWBSLevelNameErrorString(0)).toBe(jsonWBSCreationData.errorString.duplicateWBSLevel);
  });

  it("Test03 - Create button should be in the disabled state when there is a duplicate WBS level error", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test04 - Verify the number of duplicate WBS level errors - Case 1", async () => {
    expect(await wbsCreationPage.getWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it("Test05 - User should be allowed to decrement the WBS level by clicking on the minus spinner when there is a duplicate WBS level error", async () => {
    await wbsCreationPage.subtractALevel(jsonWBSCreationData.expectedText.defaultWBSLevelNames[1]);
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(0)).toBe(false);
  });

  it("Test06 - Create button should get enabled once the user rectifies the duplicate WBS level error", async() => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test07 - Check for level name uniqueness has to be made when the user clicks the plus spinner", async () => {
    await wbsCreationPage.addALevel();
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(1)).toBe(true);
  });

  it("Test08 - Verify the duplicate WBS level name error string when the user tries to increment the WBS level by clicking on the plus spinner", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB);
    expect(await wbsCreationPage.getWBSLevelNameErrorString(0)).toBe(jsonWBSCreationData.errorString.duplicateWBSLevel);
  });

  it("Test09 - Create button should be in the disabled state when there is a duplicate WBS level error", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test10 - Verify the number of duplicate WBS level errors - Case 2", async () => {
    expect(await wbsCreationPage.getWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it("Test11 - User should be allowed to increment the WBS level by clicking on the plus spinner when there is a duplicate WBS level error", async () => {
    await wbsCreationPage.addALevel();
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(2)).toBe(false);
  });

  it("Test12 - Make sure that the duplicate WBS level name error is still retained", async () => {
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(1)).toBe(true);
  });

  it("Test13 - Verify the number of duplicate WBS level errors - Case 3", async () => {
    expect(await wbsCreationPage.getWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it("Test14 - Create button should remain to be in the disabled state when the user tries to increment the WBS level by clicking on the spinner control when there is a duplicate error", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

})