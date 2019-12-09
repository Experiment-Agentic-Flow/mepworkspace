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

    await systemLevelTablePage.selectWBSFromNewTable();

    await createNewWBSUtil.createNewWBS(7);

  });

  afterAll(async () => {

    await leftNavigationPage.selectCostLibrariesFromLeftNav();

  });

  it("Test 01 - Code field should accept upto 30 characters", async () => {

    wbsItemsPage.enterCode(jsonCommon.textInput.input30Characters);

    expect(wbsItemsPage.isBlueBorderBottomDisplayedForCodeField()).toBe(true);

  });

  it("Test 02 - Code field must be no more than 30 characters long", async () => {

    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.singleChar);

    expect(wbsItemsPage.isRedBorderBottomDisplayedForCodeField()).toBe(true);

  });

  it("Test 03 - Verify the max length error string", async () => {

    expect(wbsItemsPage.getCodeErrorString()).toBe(jsonCommon.errorString.maxLength30char);

  });

  it("Test 04 - Add level 1 button should not be accessible when there is an error in the code field", async () => {

    expect(wbsItemsPage.isAddLevelButtonDisabled()).toBe(true);

  });

  it("Test 05 - Add child level button should be in the disabled state when there is an error in the code field", async () => {

    expect(wbsItemsPage.isAddChildLevelButtonDisabled()).toBe(true);

  });

  it("Test 06 - Keystroke should be stopped upon reaching the max length plus one", async () => {

    await wbsItemsPage.editCode(jsonCommon.textInput.input200Characters);

    expect(wbsItemsPage.getCodeLength()).toEqual(31);

  });

  it("Test 07 - On clearing the 31st character, Error message displayed for max length under code field should disappear", async () => {

    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);

    expect(wbsItemsPage.isBlueBorderBottomDisplayedForCodeField()).toBe(true);

  });

})