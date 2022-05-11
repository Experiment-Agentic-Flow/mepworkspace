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
import { WBSTabHelperUtil } from "../../utils/wbs-tab-helper.util";

const deleteAllLibrariesUtil  = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const navigateToCLUtil = new NavigateToCLUtil();
const wbsTabHelperUtil = new WBSTabHelperUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonSystemLevelTableData = require('../../../systemLevelTable/testData/data.json');

describe("Attribute CL item to a WBS", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 3, 2);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.clickAddWBSButton();
    await itemsPage.addWBSToACostLibrary(jsonSystemLevelTableData.sampleData.wbses[0]);
    await itemsPage.addItem(0);
    await itemsPage.clickWBSTab();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be able to attribute a CL item to a WBS by selecting an option from the least level dropdown", async () => {
    await itemsPage.addWBSAttributeToACLItem(WBSGlobals.wbsName, 3, 1);
    expect(await itemsPage.getSelectedWBSHierarchyFromTheWBSTab(WBSGlobals.wbsName)).toEqual(WBSGlobals.wbsHierarchy);
  });

  it("Test02 - Make sure that the changes are saved upon attributing a CL item to a WBS", async () => {
    await browser.refresh();
    await itemsPage.clickExpandCollapseIcon(0);
    await itemsPage.clickWBSTab();
    expect(await itemsPage.getSelectedWBSHierarchyFromTheWBSTab(WBSGlobals.wbsName)).toEqual(await WBSGlobals.wbsHierarchy);
  });

  it("Test03 - The user should be able to attribute the same CL item to two or more different WBSes", async () => {
    await itemsPage.addWBSAttributeToACLItem(jsonSystemLevelTableData.sampleData.wbses[0], 3, 2);
    expect(await itemsPage.getSelectedWBSHierarchyFromTheWBSTab(jsonSystemLevelTableData.sampleData.wbses[0])).toEqual(await WBSGlobals.wbsHierarchy);
  });

  it("Test04 - The user should be able to reset the WBS type dropdowns by selecting the unassigned option", async () => {
    await wbsTabHelperUtil.resetWBSTypeDropdown(WBSGlobals.wbsName, 1);
    expect(await itemsPage.isAWBSTypeDropdownUnassigned(WBSGlobals.wbsName)).toBe(true);
  });

  it("Test05 - Make sure that the changes are saved upon resetting the WBS type dropdowns", async () => {
    await browser.refresh();
    await itemsPage.clickExpandCollapseIcon(0);
    await itemsPage.clickWBSTab();
    expect(await itemsPage.isAWBSTypeDropdownUnassigned(WBSGlobals.wbsName)).toBe(true);
  });

});