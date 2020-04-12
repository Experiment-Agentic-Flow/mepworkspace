import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { SLTGlobals } from "../../globals/system-level-table-global";
import { prototype } from "stream";
import { protractor } from "protractor/built/ptor";
import { WBSGlobals } from "../../globals/wbs-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { async } from "q";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";

const jsonWBSItemsData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

const wbsItemsPage = new WBSItemsPage();
const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

describe("WBS GearPanel WBS level min & max validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await systemLevelTablePage.getTheNameOfAnyExistingWBSTable();
    await createNewWBSUtil.createNewWBS(7);
    // await wbsItemsPage.addMultipleChildrenUnderAParentLevel(1, 3);
    await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(1, 3, 1);
    await wbsItemsPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that WBS level name text input field has no min length restrictions", async () => {
    await browser.sleep(3000);
    await wbsItemsPage.editAWBSLevelNameTextInputFieldGearPanel(0, generateUniqueName(1));
    expect(await wbsItemsPage.isWBSLevelNameTextInputFieldBorderBottomBlueGearPanel(0)).toBe(false);
  });

  it("Test02 - WBS level name text input field has to accept upto 35 characters", async () => {
    await wbsItemsPage.enterWBSLevelNameValueGearPanel(0, generateUniqueName(35));
    expect(await wbsItemsPage.isWBSLevelNameTextInputFieldBorderBottomBlueGearPanel(0)).toBe(true);
  });

  it("Test03 - WBS level name text input field must be no more than 35 characters long", async () => {
    await wbsItemsPage.enterWBSLevelNameValueGearPanel(0, generateUniqueName(200));
    expect(await wbsItemsPage.isWBSLevelNameTextInputFieldBorderBottomRedGearPanel(0)).toBe(true);
  });

  it("Test04 - Verify the max length error string for WBS level name field", async () => {
    expect(await wbsItemsPage.getWBSLevelNameErrorStringGearPanel(0)).toBe(jsonCommon.errorString.maxLength35char);
  });

  it("Test05 - On clearing the 36th character max length error message has to disappear in the WBS level name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(wbsItemsPage.isWBSLevelNameTextInputFieldBorderBottomBlueGearPanel(0)).toBe(true);
  });
});