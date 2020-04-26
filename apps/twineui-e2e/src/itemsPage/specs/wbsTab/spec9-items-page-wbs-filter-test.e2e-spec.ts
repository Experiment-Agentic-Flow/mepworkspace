import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { WBSItemsPage } from "../../../wbsTable/pages/wbs-items.page";
import { WBSGlobals } from "../../../globals/wbs-global";
import { async } from "q";
import { browser } from "protractor";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { ItemsPageGlobals } from "../../../globals/items-page-global";

const deleteAllLibrariesUtil  = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const navigateToCLUtil = new NavigateToCLUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonSystemLevelTableData = require('../../../systemLevelTable/testData/data.json');

describe("WBS chip filter", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 3, 2);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.addItem(0);
    await itemsPage.clickWBSTab();
    await itemsPage.attributeACLItemToWBS(WBSGlobals.wbsName, 3, 1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be able to turn a WBS filter off by clicking on the appropriate WBS chip in the WBS container", async () => {
    await itemsPage.clickAWBSChip(WBSGlobals.wbsName);
    expect(await itemsPage.isNewlyAddedWBSInDeselectedState(WBSGlobals.wbsName)).toBe(true);
  });

  it("Test02 - When the user turns a WBS filter off the respective WBS type dropdowns should disappear from the WBS Tab", async () => {
    expect(await itemsPage.isNoWBSInfoAvailableWatermarkDisplayedInWBSTab()).toBe(true);
  });

  it("Test03 - Turning the WBS filter off should not remove the respective WBS chip from the settings panel", async () => {
    await itemsPage.clickGearIcon();
    expect(await itemsPage.isNewlyAddedWBSDisplayedInTheGearPanel(WBSGlobals.wbsName)).toBe(true);
  });

  it("Test04 - Turning the WBS filter on should change the respective chip to display its selected state", async () => {
    await itemsPage.clickAWBSChip(WBSGlobals.wbsName);
    expect(await itemsPage.isNewlyAddedWBSInSelectedState(WBSGlobals.wbsName)).toBe(true);
  });

  it("Test05 - Turning the WBS filter on should populate the previous valid selection in the respective WBS type dropdowns in the WBS tab", async () => {
    expect(await itemsPage.getSelectedWBSHierarchyFromTheWBSTab(WBSGlobals.wbsName)).toEqual(await ItemsPageGlobals.wbsHierarchy);
  });

  it("Test06 - Once a WBS filter is turned off the WBS tab of the newly added CL item should not contain that particular WBS info", async () => {
    await itemsPage.clickAWBSChip(WBSGlobals.wbsName);
    await itemsPage.addItem(0);
    await itemsPage.clickWBSTab();
    expect(await itemsPage.isNoWBSInfoAvailableWatermarkDisplayedInWBSTab()).toBe(true);
  });

  it("Test07 - Make sure that the changes are saved upon turning off a WBS filter", async () => {
    await browser.refresh();
    expect(await itemsPage.isNewlyAddedWBSInDeselectedState(WBSGlobals.wbsName)).toBe(true);
  });

});