import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { browser, protractor } from "protractor";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { WBSGlobals } from "../../globals/wbs-global";
import { async } from "q";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonWBSItemsData = require('../testData/data.json');

describe("Duplicate code and description check 1", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
    // await wbsItemsPage.addMultipleChildrenUnderAParentLevel(1, 3);
    await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(1, 3, 1);
    await wbsItemsPage.getItemCodeAndDescriptionOfAWBSItem(1);
    await wbsItemsPage.clickLevelN(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - For Level 2 and Beyond, The item code, if it exists has to be unique among its siblings in the current branch", async () => {
    await browser.sleep(3000);
    await browser.driver.switchTo().activeElement().sendKeys(WBSGlobals.wbsItemCode, protractor.Key.TAB);
    expect(await wbsItemsPage.IsCodeFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Verify the duplicate code error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await wbsItemsPage.getWBSItemCodeErrorString()).toBe(jsonCommon.errorString.duplicateCode);
  });

  it("Test03 - User should be allowed to tab out of the code field when it has an error message associated with it", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it("Test04 - For Level 2 and Beyond, If the code is not blank, the description need not be unique among its siblings in the current branch", async () => {
    browser.driver.switchTo().activeElement().sendKeys(WBSGlobals.wbsDescription, protractor.Key.TAB);
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomWhite()).toBe(true);
  });

  it("Test05 - For Level 2 and Beyond, Item code should be case sensitive among its siblings in the current branch", async () => {
    await wbsItemsPage.editWBSItemCode(WBSGlobals.wbsItemCode.toUpperCase(), 2);
    expect(await wbsItemsPage.IsCodeFieldBorderBottomWhite()).toBe(true);
  });

  it("Test06 - Upon editing, no error message should be displayed when the user clears the code", async () => {
    await wbsItemsPage.clearWBSItemCode(2);
    expect(await wbsItemsPage.IsCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test07 - For Level 2 and Beyond, If the code is blank, the description must be unique among its siblings in the current branch", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    await wbsItemsPage.clearWBSItemCode(1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test08 - Verify the duplicate description error string", async () => {
    expect(await wbsItemsPage.getWBSItemDescriptionErrorString()).toBe(jsonWBSItemsData.errorString.duplicateDescription);
  });

  it("Test09 - For Level 2 and Beyond, Description should be case sensitive among its siblings in the current branch", async () => {
    await wbsItemsPage.editWBSItemDescription(WBSGlobals.wbsDescription.toUpperCase(), 1);
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomWhite()).toBe(true);
  });

  it("Test10 - A subnode of the same level across different hierarchy sets can have duplicate code", async () => {
    await wbsItemsPage.getItemCodeAndDescriptionOfAWBSItem(0);
    await wbsItemsPage.clickLevelN(1);
    await browser.driver.switchTo().activeElement().sendKeys(WBSGlobals.wbsItemCode, protractor.Key.TAB);
    expect(await wbsItemsPage.IsCodeFieldBorderBottomRed()).toBe(false);
  });

  it("Test11 - A subnode of the same level across different hierarchy sets can have duplicate description", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(WBSGlobals.wbsDescription, protractor.Key.TAB);
    await browser.sleep(4000);
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomRed()).toBe(false);
  });

});