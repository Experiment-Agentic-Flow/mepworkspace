import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewWBSUtil = new CreateNewWBSUtil();
const leftNavigationPage = new LeftNavigationPage();
const wbsItemsPage = new WBSItemsPage();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonCommon = require('../../common/testData/data.json');

describe("Min & Max length validations for code", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that WBS code field has no min length restrictions", async () => {
    await browser.sleep(3000);
    await wbsItemsPage.enterCode(generateUniqueName(1));
    expect(await wbsItemsPage.isRedBorderBottomDisplayedForCodeField()).toBe(false);
  });

  it("Test02 - WBS code field has to accept upto 30 characters", async () => {
    await wbsItemsPage.editCode(generateUniqueName(30), 0);
    expect(await wbsItemsPage.isRedBorderBottomDisplayedForCodeField()).toBe(false);
  });

  it("Test03 - WBS code field must be no more than 30 characters long", async () => {
    await wbsItemsPage.editCode(generateUniqueName(31), 0);
    expect(await wbsItemsPage.isRedBorderBottomDisplayedForCodeField()).toBe(true);
  });

  it("Test04 - Verify the max length error string", async () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await wbsItemsPage.getCodeErrorString()).toBe(jsonCommon.errorString.maxLength30char);
  });

  it("Test05 - Add level button should be in the disabled state when there is a max length error in the WBS code field", async () => {
    expect(await wbsItemsPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test06 - Keystroke should be stopped upon reaching the max length plus one", async () => {
    expect(await wbsItemsPage.doesKeystrokeStopsOnReachingMaxLengthPlusOneNameForCode()).toBe(true);
  });

  it("Test07 - On clearing the 31th character max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_RIGHT, protractor.Key.BACK_SPACE);
    expect(wbsItemsPage.isBlueBorderBottomDisplayedForCodeField()).toBe(true);
  });

  it("Test08 - Ensure that the add level button is enabled once the user rectifies the max length error", async () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    await browser.sleep(2500);
    expect(await wbsItemsPage.isAddLevelButtonEnabled()).toBe(true);
  });

});