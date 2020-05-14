import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const jsonWBSItemsData = require('../testData/data.json');

const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const wbsItemsPage = new WBSItemsPage();

describe("Blank code field validations", () => {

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

  it("Test01 - The user should be allowed to tab out of the code field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsItemsPage.IsCodeFieldBorderBottomWhite()).toBe(true);
  });

  it("Test02 - The user should not be allowed to tab out from the WBS description field by leaving both WBS code and description fields blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the required field error string displayed under the description field", async () => {
    expect(await wbsItemsPage.getWBSItemDescriptionErrorString()).toBe(jsonWBSItemsData.errorString.requiredField);
  });

  it("Test04 - Add level 1 button should be in the disabled state when there is an error in either the WBS code or description field @smoke", async () => {
    expect(await wbsItemsPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test05 - Add level 2 button should be in the disabled state when there is an error in either the WBS code or description field @smoke", async () => {
    expect(await wbsItemsPage.isAddChildLevelButtonEnabled(0)).toBe(false);
  });

  it("Test06 - The user should be allowed to access other components in the page when there is an error in either the WBS code or description field", async () => {
    await wbsItemsPage.clickGearIcon();
    expect(await wbsItemsPage.isGearPanelDisplayed()).toBe(true);
  });

  it("Test07 - Make sure that the required field error is still retained with either the WBS code or description field", async () => {
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test08 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomRed()).toBe(false);
  });

});