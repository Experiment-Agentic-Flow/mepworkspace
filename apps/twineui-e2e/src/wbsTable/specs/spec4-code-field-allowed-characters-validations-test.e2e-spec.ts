import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { browser, protractor } from "protractor";
import { WBSGlobals } from "../../globals/wbs-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const wbsItemsPage = new WBSItemsPage();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonCommon = require('../../common/testData/data.json');

describe("Code field allowed characters check", () => {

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

  it("Test01 - Leading and trailing spaces should be trimmed from the WBS code field", async () => {
    await browser.sleep(3000);
    await wbsItemsPage.enterCode(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsItemsPage.getCode()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - WBS code field should accept alphanumeric characters", async () => {
    await wbsItemsPage.clearCode(0);
    await wbsItemsPage.enterCode(generateUniqueName(5, "alphanumeric"));
    expect(await wbsItemsPage.IsCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - WBS code field should accept all the special characters", async () => {
    await wbsItemsPage.clearCode(0);
    await wbsItemsPage.enterCode(jsonCommon.textInput.specialCharacters);
    expect(await wbsItemsPage.IsCodeFieldBorderBottomBlue()).toBe(true);
  });

});