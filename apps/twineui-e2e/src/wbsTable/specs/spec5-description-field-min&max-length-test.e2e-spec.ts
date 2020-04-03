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

describe("Description field min and max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that WBS description field has no min length restrictions", async () => {
    await browser.sleep(3000);
    await wbsItemsPage.enterWBSItemDescription(generateUniqueName(1));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - WBS description field has to accept upto 200 characters", async () => {
    await wbsItemsPage.clearWBSItemDescription(0);
    await wbsItemsPage.enterWBSItemDescription(generateUniqueName(200));
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomBlue()).toBe(false);
  });

  it("Test03 - WBS description field must be no more than 200 characters long", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1));
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error string displayed under the description field", async () => {
    expect(await wbsItemsPage.getWBSItemDescriptionErrorString()).toBe(jsonCommon.errorString.maxLength200char);
  });

  it("Test05 - Add level button should be in the disabled state when there is a max length error in the WBS description field", async () => {
    expect(await wbsItemsPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test06 - On clearing the 201st character max length error message displayed under the description field has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomBlue()).toBe(true);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  });

  it("Test08 - Ensure that the add level button is enabled once the user rectifies the max length error", async () => {
    expect(await wbsItemsPage.isAddLevelButtonEnabled()).toBe(true);
  });

});