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
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonWBSItemsData = require('../testData/data.json');

describe("Min & Max length validations for code", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - WBS code field has to accept upto 30 characters", async () => {
    await wbsItemsPage.clearWBSItemCode(0);
    await browser.sleep(1000);
    await wbsItemsPage.enterWBSItemCode(generateUniqueName(30));
    await expect(await wbsItemsPage.IsCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - WBS code field must be no more than 30 characters long", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1));
    expect(await wbsItemsPage.IsCodeFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string displayed under the code field", async () => {
    expect(await wbsItemsPage.getWBSItemCodeErrorString()).toBe(jsonCommon.errorString.maxLength30char);
  });

  it("Test04 - Add level button should be in the disabled state when there is a max length error in the WBS code field", async () => {
    expect(await wbsItemsPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test05 - On clearing the 31st character in the code field max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(wbsItemsPage.IsCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Ensure that the add level button is enabled once the user rectifies the max length error", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB , protractor.Key.TAB);
    await browser.sleep(6000);
    expect(await wbsItemsPage.isAddLevelButtonEnabled()).toBe(true);
  });

  it("Test07 - User should be allowed to access the more button even when there are error messages across the given WBS table", async () => {
    await wbsItemsPage.clickAddLevel1Button();
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(41), protractor.Key.TAB);
    await wbsItemsPage.clickWBSHierarchyMoreButton(1);
    await wbsItemsPage.clickWBSHierarchyMoreDeleteOption(1);
    expect(await wbsItemsPage.retrieveCount()).toEqual(1);
  });

});