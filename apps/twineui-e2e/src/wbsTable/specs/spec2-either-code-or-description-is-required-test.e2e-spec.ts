import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { WBSGlobals } from "../../globals/wbs-global";
import { browserWaitUntilElementIsClickable } from "common_e2e_files/utils/browser-wait-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const jsonCommon = require('../../common/testData/data.json');
const jsonWBSItemsData = require('../testData/data.json');

const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const wbsItemsPage = new WBSItemsPage();

describe("Either code or description is required", () => {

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

  it("Test01 - User should not be allowed to tab out of the description field without entering either code or description", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB);
    await browser.sleep(2000);
    expect(await wbsItemsPage.isRedBorderBottomDisplayedForDescriptionField()).toBe(true);
  });

  it("Test02 - Verify the error string", async () => {
    expect(await wbsItemsPage.getDescriptionErrorString()).toBe(jsonWBSItemsData.errorString.requiredField);
  });

  it("Test03 - Add level 1 button should not be accessible when there is an error in either code or description field", async () => {
    expect(await wbsItemsPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test04 - Add child level button should be in the disabled state until the user defines either code or description", async () => {
    expect(await wbsItemsPage.isAddChildLevelButtonState()).toBe[ 'true' ];
  });

});