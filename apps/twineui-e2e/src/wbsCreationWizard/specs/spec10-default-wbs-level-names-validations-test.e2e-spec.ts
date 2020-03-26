import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonWBSCreationData = require('../testData/data.json');

describe("Default WBS level names validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
    await wbsCreationPage.editWBSHierarchyLevels(7);
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Each newly added WBS level name text input field should be pre-populated with a unique name by default @smoke", async () => {
    expect(await wbsCreationPage.getExistingWBSLevelNamesList()).toEqual(jsonWBSCreationData.expectedText.defaultWBSLevelNames);
  });

  it("Test02 - WBS level name text input field should be user-editable @smoke", async () => {
    await wbsCreationPage.editAWBSLevelNameTextInputField(0, jsonWBSCreationData.textInput.wbsLevelNewName);
    expect(await wbsCreationPage.getWBSLevelNameValue(0)).toBe(jsonWBSCreationData.textInput.wbsLevelNewName);
  });

  it("Test03 -  A WBS level name should get reverted back to its default value even if the user clears the existing name and tabs out of it", async () => {
    await wbsCreationPage.clearWBSLevelNameTextInputField(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsCreationPage.getWBSLevelNameValue(0)).toBe(jsonWBSCreationData.expectedText.defaultWBSLevelNames[0]);
  });

});