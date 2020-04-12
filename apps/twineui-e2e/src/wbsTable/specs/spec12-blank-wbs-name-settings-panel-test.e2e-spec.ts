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

describe("Gear panel WBS name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
    // await wbsItemsPage.addMultipleChildrenUnderAParentLevel(1, 3);
    await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(1, 3, 1);
  });

  beforeEach(async () => {
    await wbsItemsPage.clickWBSHierarchyExpandCollapseIcon(0);
    await wbsItemsPage.clickGearIcon();
    await browser.sleep(1000);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Upon clearing the WBS name no error message should be displayed", async () => {
    await wbsItemsPage.clearWBSNameGearPanel();
    expect(await wbsItemsPage.isWBSNameFieldBorderBottomBlueGearPanel()).toBe(true);
  }); 

  it("Test02 - Previous valid entry should be retained on re-opening the settings panel after clicking away/tabbing out from the settings panel when the WBS name field is empty", async () => {
    expect (await wbsItemsPage.getWBSNameGearPanel()).toBe(WBSGlobals.wbsName);
  }); 

  it("Test03 - The user should not allowed to tab out of the gear panel WBS field by leaving it blank", async () => {
    await wbsItemsPage.clearWBSNameGearPanel();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsItemsPage.isWBSNameFieldBorderBottomRedGearPanel()).toBe(true);
  }); 

  it("Test04 - Verify the required field error string under the WBS name field in the gear panel", async () => {
    await wbsItemsPage.clearWBSNameGearPanel();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await wbsItemsPage.getWBSNameErrorStringGearPanel()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test05 - The user should be allowed to access other components in the gear panel when there is an error in the WBS name field", async () => {
    await wbsItemsPage.clearWBSNameGearPanel();
    await wbsItemsPage.clickTableSharingToggle();
    expect(await wbsItemsPage.isWBSTableShared()).toBe(true);
  });

});