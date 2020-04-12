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

describe("WBS GearPanel WBS name duplicate validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await systemLevelTablePage.getTheNameOfAnyExistingWBSTable();
    await createNewWBSUtil.createNewWBS(7);
    // await wbsItemsPage.addMultipleChildrenUnderAParentLevel(1, 3);
    await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(1, 3, 1);
    await wbsItemsPage.clickGearIcon();
    await wbsItemsPage.clearWBSNameGearPanel();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the duplicate WBS name error message is not displayed until the user tabs out of the name field", async () => {
    browser.driver.switchTo().activeElement().sendKeys(SLTGlobals.existingWBSTableName);
    expect(await wbsItemsPage.isWBSNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsItemsPage.isWBSNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await wbsItemsPage.getWBSNameErrorStringGearPanel()).toBe(jsonWBSCreationData.errorString.duplicateWBSName);
  });

  it("Test04 - WBS name should be case insensitive", async () => {
    await wbsItemsPage.editWBSNameGearPanel(SLTGlobals.existingWBSTableName.toLocaleUpperCase());
    expect(await wbsItemsPage.isWBSNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it("Test05 - Verify the duplicate error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await wbsItemsPage.getWBSNameErrorStringGearPanel()).toBe(jsonWBSCreationData.errorString.duplicateWBSName);
  });

  it("Test06 - Duplicate error message should disappear upon entering a valid name", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB);
    expect(await wbsItemsPage.isWBSNameFieldBorderBottomWhiteGearPanel()).toBe(true);
  });

});