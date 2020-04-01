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

describe("WBS GearPanel WBS level default names validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await systemLevelTablePage.getTheNameOfAnyExistingWBSTable();
    await createNewWBSUtil.createNewWBS(7);
    await wbsItemsPage.addMultipleChildrenUnderAParentLevel(1, 3);
    await wbsItemsPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Each newly added WBS level name text input field should be pre-populated with a unique name by default", async () => {
    expect(await wbsItemsPage.getExistingWBSLevelNamesListInGearPanel()).toEqual(jsonWBSItemsData.expectedText.defaultWBSLevelNames);
  });

  it("Test02 - WBS level name text input field should be user-editable", async () => {
    await wbsItemsPage.editAWBSLevelNameTextInputField(0, jsonWBSItemsData.textInput.wbsLevelNewName);
    expect(await wbsItemsPage.getWBSLevelNameValue(0)).toBe(jsonWBSItemsData.textInput.wbsLevelNewName);
  });

  it("Test03 -  Changes made to the existing level names should get reflected in the WBS Table", async () => {
    await browser.sleep(1500);
    expect(await wbsItemsPage.getWBSTableLevelNameValue(0)).toBe(jsonWBSItemsData.textInput.wbsLevelNewName);
  });

  it("Test04 -  A WBS level name should get reverted back to its default value even if the user clears the existing name and tabs out of it", async () => {
    await wbsItemsPage.clearWBSLevelNameTextInputField(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsItemsPage.getWBSLevelNameValue(0)).toBe(jsonWBSItemsData.expectedText.defaultWBSLevelNames[0]);
  });
});