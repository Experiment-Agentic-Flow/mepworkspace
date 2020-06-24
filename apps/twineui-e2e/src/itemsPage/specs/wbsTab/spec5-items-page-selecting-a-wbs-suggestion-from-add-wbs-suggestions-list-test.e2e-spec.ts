import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { SystemLevelTablePage } from "../../../systemLevelTable/pages/system-level-table.page";
import { async } from "q";
import { WBSGlobals } from "../../../globals/wbs-global";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { browser, protractor } from "protractor";
import { browserWaitUntilVisibilityOf } from "common_e2e_files/utils/browser-wait-helper.util";

const deleteAllLibrariesUtil  = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');
const jsonSystemLevelTableData = require('../../../systemLevelTable/testData/data.json');

describe("Selecting a WBS Suggestion from Add WBS suggestions list", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await systemLevelTablePage.getListOfOnlineWBSTables();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.addItem(0);
    await itemsPage.clickWBSTab();
    await itemsPage.clickAddWBSButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be able to select an option from the WBS suggestions by clicking on it", async () => {
    await itemsPage.addWBSToACostLibrary(WBSGlobals.wbsName);
    expect(await itemsPage.isSelectedWBSAddedToACL(WBSGlobals.wbsName)).toBe(true);
  });

  it("Test02 - The newly added WBS chip should be in the selected state by default", async () => {
    expect(await itemsPage.isNewlyAddedWBSInSelectedState(WBSGlobals.wbsName)).toBe(true);
  });

  it("Test03 - The WBS tab should be populated with the relevant WBS label as soon as the user adds a WBS to a cost library", async () => {
    const wbses = await itemsPage.getWbsTabLabelTexts();
    const arrLen = await wbses.length;
    expect(await ItemsPageGlobals.wbsTabFieldLabeltexts[arrLen-1]).toBe(WBSGlobals.wbsName);
  });

  it("Test04 - The WBS tab should be populated with relevant WBS Type dropdowns even when none of the hierarchy sets for the newly Added WBS are completely defined", async () => {
    expect(await itemsPage.getWBSTypeDropdownLabelsOfGivenWBSTable(WBSGlobals.wbsName)).toEqual(WBSGlobals.wbsLevelNames);
  });

  it("Test05 - As soon as the user adds a WBS chip, Manage Associated WBS section inside the settings panel should be updated with the newly added WBS", async () => {
    expect(await itemsPage.isNewlyAddedWBSDisplayedInTheGearPanel(WBSGlobals.wbsName)).toBe(true);
  });

  it("Test06 - A WBS which has already been added should not be available in the Add WBS suggestion list for the user to select", async () => {
    await itemsPage.clickAddWBSButton();
    expect(await ItemsPageGlobals.addWBSSuggestions).not.toContain(WBSGlobals.wbsName);
  });

  it("Test07 - Pressing the enter key after entering the name of the WBS in the Add WBS text input area should add the respective WBS chip to the WBS container", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonSystemLevelTableData.sampleData.wbses[0], protractor.Key.ENTER);
    expect(await itemsPage.isSelectedWBSAddedToACL(jsonSystemLevelTableData.sampleData.wbses[0])).toBe(true);
  });

  it("Test08 - When the user adds another new WBS in addition to the existing WBS, the WBS tab should be updated with the newly added WBS label information", async () => {
    expect(await itemsPage.getWbsTabLabelTexts()).toEqual([WBSGlobals.wbsName, jsonSystemLevelTableData.sampleData.wbses[0]]);
  });

  it("Test09 - When the user adds another new WBS in addition to the existing WBS, the WBS tab should be updated with the newly added WBS type dropdowns", async () => {
    expect(await itemsPage.isWBSTabUpdatedWithTheNewlyAddedWBSTypeDropdownLabels(WBSGlobals.wbsName, jsonSystemLevelTableData.sampleData.wbses[0])).toBe(true);
  });

  it("Test10 - Each newly added CL item should inherit the WBS info from the WBS container", async () => {
    await itemsPage.addItem(0);
    await itemsPage.clickWBSTab();
    expect(await itemsPage.getWbsTabLabelTexts()).toEqual([WBSGlobals.wbsName, jsonSystemLevelTableData.sampleData.wbses[0]]);
  });

});