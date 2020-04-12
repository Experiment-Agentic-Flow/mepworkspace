import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { prototype } from "stream";
import { protractor } from "protractor/built/ptor";
import { WBSGlobals } from "../../globals/wbs-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { async } from "q";

const jsonWBSItemsData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

describe("Gear Panel WBS name allowed characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
    // await wbsItemsPage.addMultipleChildrenUnderAParentLevel(1, 3);
    await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(1, 3, 1);
    await wbsItemsPage.clickGearIcon();
    await wbsItemsPage.clearWBSNameGearPanel();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Leading and trailing spaces should be trimmed from the WBS name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.leadingTrailingSpace, protractor.Key.TAB);
    expect(await wbsItemsPage.getWBSNameGearPanel()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - WBS name field should accept alphanumeric characters", async () => {
    await wbsItemsPage.clearWBSNameGearPanel();
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(35, "alphanumeric"));
    expect(await wbsItemsPage.isWBSNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it("Test03 - WBS name field should accept all the special characters", async () => {
    await wbsItemsPage.clearWBSNameGearPanel();
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.specialCharacters);
    expect(await wbsItemsPage.isWBSNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

});