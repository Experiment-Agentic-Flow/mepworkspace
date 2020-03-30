import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { async } from "q";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonWBSCreationData = require('../testData/data.json');

describe("WBS Levels - Duplicate check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
    await wbsCreationPage.addALevel();
    await wbsCreationPage.editAWBSLevelNameTextInputField(0, jsonWBSCreationData.expectedText.defaultWBSLevelNames[2]);
    await wbsCreationPage.editAWBSLevelNameTextInputField(1, jsonWBSCreationData.expectedText.defaultWBSLevelNames[3]);
    await wbsCreationPage.editWBSHierarchyLevels(4);
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Check for level name uniqueness has to be made when the user enters a numeric input and tabs out of it", async () => {
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(2)).toBe(true);
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(3)).toBe(true);
  });

  it("Test02 - Verify the number of duplicate WBS level errors - Case 4", async () => {
    expect(await wbsCreationPage.getWBSLevelNameDuplicateErrorsCount()).toEqual(2);
  });

  it("Test03 - Create button should be in the disabled state when there are duplicate WBS level errors", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test04 - User should be allowed to access other level name text input fields when there is an error in the WBS levels container", async () => {
    await wbsCreationPage.clearWBSLevelNameTextInputField(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsCreationPage.getWBSLevelNameValue(0)).toBe(jsonWBSCreationData.expectedText.defaultWBSLevelNames[0]);
  });

  it("Test05 - Verify the number of duplicate WBS level errors - Case 5", async () => {
    expect(await wbsCreationPage.getWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it("Test06 - Make sure that the last available WBS level text input field still has got duplicate error", async () => {
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(3)).toBe(true);
  });

  it("Test07 - Create button should remain to be in the disabled state even when user clears one of the duplicate WBS level name error", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test08 - User should be allowed to edit the WBS table name even when there is an error in the WBS level container", async () => {
    await wbsCreationPage.enterNewWBSName();
    expect(await wbsCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test09 - WBS level names should be case insensitive", async () => {
    await wbsCreationPage.editAWBSLevelNameTextInputField(1, jsonWBSCreationData.textInput.wbsLevelCaseInsensitive);
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(1)).toBe(true);
  });

  it("Test10 - Verify the number of duplicate WBS level errors - Case 6", async () => {
    expect(await wbsCreationPage.getWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it("Test11 - Create button should remain to be in the disabled state when the user enters case insensitive values for the duplicated WBS level name", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test12 - User should be able to access the wbs hierarchy levels numeric input area when there is an error in the WBS levels container", async () => {
    await wbsCreationPage.editWBSHierarchyLevels(1);
    expect(await wbsCreationPage.getWBSLevelNamesTextInputFieldsCount()).toEqual(1);
  });

  it("Test13 - Create button should get enabled once the user rectifies all the duplicate WBS level errors", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });
});