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
import { ItemsPageGlobals } from "../../../globals/items-page-global";

const deleteAllLibrariesUtil  = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const wbsItemsPage = new WBSItemsPage();

const jsonItems = require('../../../itemsPage/testData/data.json');

describe("WBS Type dropdown list validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 3, 2);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.addItem(0);
    await itemsPage.clickWBSTab();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - For a 3 Level WBS, Child level dropdown list should contain relevant work breakdown suggestions", async () => {
    await wbsItemsPage.getWorkBreakDownsThatBelongsToASpecificWBSTypeUnderAWBSHeader(WBSGlobals.wbsName, 3);
    await wbsItemsPage.sortWBS(WBSGlobals.workBreakdownsOfSpecificWBSType);
    expect(await itemsPage.getWBSTypeDropDownSuggestions(WBSGlobals.wbsName, 2)).toEqual([WBSGlobals.sortedWorkBreakdownsList, jsonItems.wbsTypeDropdown.reset]);
  });

  it("Test02 - For a 3 Level WBS, Work breakdowns listed in the parent level dropdown should have atleast one child under it", async () => {
    await itemsPage.getExpectedWBSTypeDropdownSuggestions(WBSGlobals.wbsName, 3, 2);
    await wbsItemsPage.sortWBS(ItemsPageGlobals.wbsTypeDropdownSuggestionsBackend);
    expect(await itemsPage.getWBSTypeDropDownSuggestions(WBSGlobals.wbsName, 1)).toEqual([WBSGlobals.sortedWorkBreakdownsList, jsonItems.wbsTypeDropdown.reset]);
  });

  it("Test03 - For a 3 Level WBS, Each work breakdown listed in the grand parent level dropdown should be fully defined upto its least node", async () => {
    await itemsPage.getExpectedWBSTypeDropdownSuggestions(WBSGlobals.wbsName, 3, 1);
    await wbsItemsPage.sortWBS(ItemsPageGlobals.wbsTypeDropdownSuggestionsBackend);
    expect(await itemsPage.getWBSTypeDropDownSuggestions(WBSGlobals.wbsName, 0)).toEqual([WBSGlobals.sortedWorkBreakdownsList, jsonItems.wbsTypeDropdown.reset])
  });

  it("Test04 - After assigning a CL item to a WBS hierarchy the list should narrow down to show only its siblings upon clicking any of the WBS Type dropdown", async () => {
    await itemsPage.attributeACLItemToWBS(WBSGlobals.wbsName, 3, 1);
    await itemsPage.getAllTheSiblingsOfSelectedWBSTypeDropdownOption(WBSGlobals.wbsName, 3, 2, ItemsPageGlobals.wbsHierarchy[1][0], ItemsPageGlobals.wbsHierarchy[1][1]);
    expect(await itemsPage.getWBSTypeDropDownSuggestions(WBSGlobals.wbsName, 1)).toEqual([ItemsPageGlobals.selectedWBSTypeDropdownOptionSiblings, jsonItems.wbsTypeDropdown.reset]);
  });

});