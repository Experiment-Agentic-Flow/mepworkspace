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
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonCommon = require('../../common/testData/data.json');

describe("Allowed characters check for description", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Leading and trailing spaces should be trimmed from the WBS description field", async () => {
    await browser.sleep(3000);
    await wbsItemsPage.enterWBSItemDescription(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browser.sleep(2000);
    expect(await wbsItemsPage.getWBSItemDescription()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - WBS description field should accept alphanumeric characters", async () => {
    await wbsItemsPage.clearWBSItemDescription(0);
    await wbsItemsPage.enterWBSItemDescription(generateUniqueName(20, "alpahanumeric"));
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - WBS description field should accept all the special characters", async () => {
    await wbsItemsPage.clearWBSItemDescription(0);
    await wbsItemsPage.enterWBSItemDescription(jsonCommon.textInput.specialCharacters);
    expect(await wbsItemsPage.IsDescriptionFieldBorderBottomBlue()).toBe(true);
  });

});