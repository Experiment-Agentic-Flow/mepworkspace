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

describe("WBS GearPanel WBS name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
    await wbsItemsPage.addMultipleChildrenUnderAParentLevel(1, 3);
    await wbsItemsPage.clickGearIcon();
  });

  // beforeEach(async () => {
  //   // await wbsItemsPage.clickExpandCollapseIcon(0);
  //   await wbsItemsPage.clickGearIcon();
  // });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that WBS name field has no min length restrictions", async () => {
    await wbsItemsPage.cleargearPanelWBSName();
    browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1), protractor.Key.TAB);
    expect(await wbsItemsPage.isWhiteBorderBottomDisplayedForGearPanelWBSName()).toBe(true);
  });

  it("Test02 - WBS name field has to accept upto 35 characters", async () => {
    await wbsItemsPage.cleargearPanelWBSName();
    browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(35));
    expect(await wbsItemsPage.isBlueBorderBottomDisplayedForGearPanelWBSName()).toBe(true);
  });

  it("Test03 - WBS name field must be no more than 35 characters long", async () => {
    await wbsItemsPage.cleargearPanelWBSName();
    browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(40));
    expect(await wbsItemsPage.isRedBorderBottomDisplayedForGearPanelWBSName()).toBe(true);
  });

  it("Test04 - Verify the max length error string for WBS table name", async () => {
    expect(await wbsItemsPage.getGearPanelWBSNameErrorString()).toBe(jsonCommon.errorString.maxLength35char);
  });

  it("Test05 - On clearing the 36th character max length error message has to disappear in WBS name field", async () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await wbsItemsPage.isBlueBorderBottomDisplayedForGearPanelWBSName()).toBe(true);
  });
});