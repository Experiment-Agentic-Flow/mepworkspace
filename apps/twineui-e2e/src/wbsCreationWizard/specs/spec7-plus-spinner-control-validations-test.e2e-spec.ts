import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { async } from "q";
import { WBSGlobals } from "../../globals/wbs-global";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonWBSCreationData = require('../testData/data.json');

describe("Plus spinner control validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - User should be able to increment the WBS hierarchy levels by clicking on the plus spinner @smoke", async () => {
    await wbsCreationPage.incrementWBSHierarchyLevels();
    expect(await wbsCreationPage.getExistingWBSLevelNamesList()).toEqual(jsonWBSCreationData.expectedText.defaultWBSLevelNames);
  });

  it("Test02 - User should not be allowed to increment the WBS hierarchy levels beyond 7 by clicking on the plus spinner", async () => {
    await wbsCreationPage.clickPlusSpinner();
    expect(await wbsCreationPage.isWBSHierarchyLevelsSpinnerBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max supported levels reached error string when the user tries to hit ENTER on the plus spinner beyound the max level", async () => {
    expect(await wbsCreationPage.getWBSHierarchyLevelsSpinnerControlErrorString()).toBe(jsonWBSCreationData.errorString.maxSupportedLevels);
  });

  it("Test04 - Create button should be in the disabled state when the max supported levels reached error string is displayed", async () => {
    expect(wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - Make sure that WBS hierarchy levels is not incremented by one when the user tries to increment the value beyond 7", async () => {
    await wbsCreationPage.getWBSHierarchyLevels();
    expect(await WBSGlobals.wbsHierarchyLevels).toEqual(7);
  });

  it("Test06 - WBS level name text input fields should not be incremented by one when the user tries to increment the value beyond 7", async () => {
    expect(await wbsCreationPage.getExistingWBSLevelNamesList()).toEqual(jsonWBSCreationData.expectedText.defaultWBSLevelNames);
  });

  it("Test07 - On Focus out, max supported levels reached error string should disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsCreationPage.isWBSHierarchyLevelsSpinnerBorderBottomWhite()).toBe(true);
  });

  it("Test08 - On focus out, previous applicable value should be retained when the user tries to increment the value beyond 7", async () => {
    await wbsCreationPage.getWBSHierarchyLevels();
    expect(await WBSGlobals.wbsHierarchyLevels).toEqual(7);
  });

  it("Test9 - Create button should get enabled once the user rectifies the max supported levels reached error", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test10 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    await wbsCreationPage.getWBSHierarchyLevels();
    expect(await WBSGlobals.wbsHierarchyLevels).toEqual(1);
  });
})