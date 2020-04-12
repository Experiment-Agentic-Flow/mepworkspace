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

describe("Gear Panel WBS level name allowed characters validations", () => {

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

  it("Test01 - Leading and trailing spaces should be trimmed from a WBS level name text input field", async () => {
    await browser.sleep(3000);
    await wbsItemsPage.editAWBSLevelNameTextInputFieldGearPanel(0, jsonCommon.textInput.leadingTrailingSpace);
    expect(await wbsItemsPage.getWBSLevelNameGearPanel(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - WBS level name text input field should accept alphanumeric characters", async () => {
    await wbsItemsPage.enterWBSLevelNameValueGearPanel(0, generateUniqueName(35, "alphanumeric"));
    expect(await wbsItemsPage.isWBSLevelNameTextInputFieldBorderBottomBlueGearPanel(0)).toBe(true);
  });

  it("Test03 - WBS level name field should accept all the special characters", async () => {
    await wbsItemsPage.enterWBSLevelNameValueGearPanel(0, jsonCommon.textInput.specialCharacters);
    expect(await wbsItemsPage.isWBSLevelNameTextInputFieldBorderBottomBlueGearPanel(0)).toBe(true);
  });
});