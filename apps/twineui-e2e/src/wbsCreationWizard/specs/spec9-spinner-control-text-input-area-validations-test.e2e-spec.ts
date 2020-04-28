import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { WBSGlobals } from "../../globals/wbs-global";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonWBSCreationData = require('../testData/data.json');

describe("Spinner control text input area validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - By default, WBS hierarchy levels value should be 1 @smoke", async () => {
    await wbsCreationPage.getWBSHierarchyLevels();
    expect(WBSGlobals.wbsHierarchyLevels).toEqual(1);
  });

  it("Test02 - WBS hierarchy levels should be inline editable @smoke", async () => {
    await wbsCreationPage.editWBSHierarchyLevels(5);
    expect(await wbsCreationPage.getWBSLevelNamesTextInputFieldsCount()).toEqual(5);
  });

  it("Test03 - Maximum supported WBS hierarchy levels has to be 7 upon editing the WBS hierarchy levels", async () => {
    await wbsCreationPage.editWBSHierarchyLevels(9);
    expect(await wbsCreationPage.getWBSLevelNamesTextInputFieldsCount()).toEqual(5);
  });

  it("Test04 - User should not be allowed to decrement the WBS hierarchy levels below 1 upon editing", async () => {
    await wbsCreationPage.editWBSHierarchyLevels(0);
    expect(await wbsCreationPage.getWBSLevelNamesTextInputFieldsCount()).toEqual(5);
  });

  it("Test05 - Clicking into the WBS hierarchy levels text input area should change to display its edit status", async () => {
    await wbsCreationPage.clickWBSHierarchyLevelsTextInputArea();
    expect(await wbsCreationPage.isWBSHierarchyLevelsSpinnerBorderBottomBlue()).toBe(true);
  });

  it("Test06 - No error message should be displayed on clearing the WBS hierarchy levels numeric input", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    expect(await wbsCreationPage.isWBSHierarchyLevelsSpinnerBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Max supported levels reached error message has to be displayed when the user tries to enter a value which is greater than 7", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(9);
    expect(await wbsCreationPage.isWBSHierarchyLevelsSpinnerBorderBottomRed()).toBe(true);
  });

  it("Test08 - Verify the max supported levels reached error string when the user tries to enter a numeric value above the maximum supported levels", async () => {
    expect(await wbsCreationPage.getWBSHierarchyLevelsSpinnerControlErrorString()).toBe(jsonWBSCreationData.errorString.maxSupportedLevels);
  });

  it("Test09 - Upon tabbing out, max supported levels reached error message should disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsCreationPage.isWBSHierarchyLevelsSpinnerBorderBottomBlue()).toBe(true);
  });

  it("Test10 - Max length of WBS hierarchy level text input area should be 1", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.DELETE, 33, protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await wbsCreationPage.getWBSLevelNamesTextInputFieldsCount()).toEqual(3);
  });

  it("Test11 - Existing value should be retained even if the user clears the value and tabs out of the WBS hierarchy levels", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.DELETE, protractor.Key.TAB);
    await wbsCreationPage.getWBSHierarchyLevels();
    expect(await WBSGlobals.wbsHierarchyLevels).toEqual(3);
  });

  it("Test12 - When the user enters 0 into the WBS hierarchy levels text input area no error message should be displayed", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.DELETE, 0);
    expect(await wbsCreationPage.isWBSHierarchyLevelsSpinnerBorderBottomBlue()).toBe(true);
  });

});