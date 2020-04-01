import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const wbsItemsPage = new WBSItemsPage();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonWBSItemsData = require('../testData/data.json');

describe("Blank description field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
    await wbsItemsPage.editCode(generateUniqueName(5, "alpahanumeric"), 0);
    await wbsItemsPage.enterDescription(generateUniqueName(5, "alphanumeric"));
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Upon clearing the WBS description no error message should be displayed", async () => {
    await browser.sleep(3000);
    await wbsItemsPage.clearDescription(0);
    expect(await wbsItemsPage.isBlueBorderBottomDisplayedForDescriptionField()).toBe(true);
  });

  it("Test02 - The user should be allowed to tab out of the description field by leaving it blank", async () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsItemsPage.isWhiteBorderBottomDisplayedForDescriptionField()).toBe(true);
  });

  it("Test03 - When the code is blank, The user should not allowed to tab out of the description field by leaving it blank", async () => {
    await wbsItemsPage.clearCode(0);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB);
    expect(await wbsItemsPage.isRedBorderBottomDisplayedForDescriptionField()).toBe(true);
  });

  it("Test04 - Add level 1 button should be in the disabled state when there is an error in either the WBS code or description field", async () => {
    expect(await wbsItemsPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test05 - Add level 2 button should be in the disabled state when there is an error in either the WBS code or description field", async () => {
    expect(await wbsItemsPage.isAddChildLevelButtonState()).toBe['true'];
  });

  it("Test06 - The user should be allowed to access other components in the page when there is an error in either the WBS code or description field", async () => {
    await wbsItemsPage.clickGearIcon();
    expect(await wbsItemsPage.isGearPanelDisplayed()).toBe(true);
  });

  it("Test07 - Make sure that the required field error is still retained with either the WBS code or description field", async () => {
    expect(await wbsItemsPage.isRedBorderBottomDisplayedForDescriptionField()).toBe(true);
  });

});