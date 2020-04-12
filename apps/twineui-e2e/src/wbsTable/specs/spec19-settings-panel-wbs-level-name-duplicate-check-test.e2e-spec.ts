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
const jsonWBSCreationData = require('../../wbsCreationWizard/testData/data.json');

const wbsItemsPage = new WBSItemsPage();
const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

describe("WBS GearPanel WBS level duplicate validations", () => {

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

  it("Test01 - Duplicate WBS level names not permitted", async () => {
    await browser.sleep(3000);
    await wbsItemsPage.editAWBSLevelNameTextInputFieldGearPanel(0, jsonWBSItemsData.expectedText.defaultWBSLevelNames[1]);
    expect(await wbsItemsPage.isWBSLevelNameTextInputFieldBorderBottomRedGearPanel(0)).toBe(true);
  });

  it("Test02 - Verify the duplicate WBS level name error string displayed in the settings panel", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await wbsItemsPage.getWBSLevelNameErrorStringGearPanel(0)).toBe(jsonWBSCreationData.errorString.duplicateWBSLevel);
  });

  it("Test03 - Verify the number of duplicate WBS level errors - Case 1", async () => {
    expect(await wbsItemsPage.getWBSLevelNameDuplicateErrorsCountGearPanel()).toEqual(1);
  });

  it("Test04 - WBS level names should be case insensitive", async () => {
    await wbsItemsPage.editAWBSLevelNameTextInputFieldGearPanel(2, jsonWBSItemsData.expectedText.defaultWBSLevelNames[1].toLocaleUpperCase());
    expect(await wbsItemsPage.isWBSLevelNameTextInputFieldBorderBottomRedGearPanel(2)).toBe(true);
  });

  it("Test05 - Verify the number of duplicate WBS level errors - Case 2", async () => {
    expect(await wbsItemsPage.getWBSLevelNameDuplicateErrorsCountGearPanel()).toEqual(2);
  });

  it("Test06 - User should be able to access the wbs name when there is an error in the WBS levels container", async () => {
    const wbsName = await generateUniqueName(4);
    await wbsItemsPage.editWBSNameGearPanel(wbsName);
    expect(await wbsItemsPage.getWBSNameGearPanel()).toBe(wbsName);
  });

  it("Test07 - Previous valid entry should be retained on re-opening the settings panel after clicking away/tabbing out from the settings panel when there are error in the WBS level container", async () => {
    await wbsItemsPage.clickWBSHierarchyExpandCollapseIcon(0);
    await wbsItemsPage.clickGearIcon();
    expect(await wbsItemsPage.getExistingWBSLevelNamesListInGearPanel()).toEqual(jsonWBSItemsData.expectedText.defaultWBSLevelNames);
  });

});