import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { browser, protractor } from "protractor";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const jsonCommon = require('../../common/testData/data.json');

describe("Code field must be no more than 30 characters long", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
    await createNewWBSUtil.createNewWBS(7);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Code field should accept upto 30 characters", async () => {
    wbsItemsPage.enterCode(jsonCommon.textInput.input30Characters);
    expect(await wbsItemsPage.isBlueBorderBottomDisplayedForCodeField()).toBe(true);
  });

  it("Test02 - Code field must be no more than 30 characters long", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.singleChar);
    expect(await wbsItemsPage.isRedBorderBottomDisplayedForCodeField()).toBe(true);
  });

  it("Test03 - Verify the max length error string", async () => {
    expect(await wbsItemsPage.getCodeErrorString()).toBe(jsonCommon.errorString.maxLength30char);
  });

  it("Test04 - Add level 1 button should not be accessible when there is an error in the code field", async () => {
    expect(await wbsItemsPage.isAddLevelButtonDisabled()).toBe(true);
  });

  it("Test05 - Add child level button should be in the disabled state when there is an error in the code field", async () => {
    expect(await wbsItemsPage.isAddChildLevelButtonDisabled()).toBe(true);
  });

  it("Test06 - Keystroke should be stopped upon reaching the max length plus one", async () => {
    await wbsItemsPage.editCode(jsonCommon.textInput.input200Characters);
    expect(await wbsItemsPage.getCodeLength()).toEqual(31);
  });

  it("Test07 - On clearing the 31st character, Error message displayed for max length under code field should disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await wbsItemsPage.isBlueBorderBottomDisplayedForCodeField()).toBe(true);
  });

})