import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { WBSGlobals } from "../../globals/wbs-global";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { NavigateToCLUtil } from "../../costLibraryCards/utils/navigation-helper.util";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";


const jsonWBSItemsData = require('../testData/data.json');

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const navigateToCLUtil = new NavigateToCLUtil();
const itemsPage = new ItemsPage();


describe("Cannot delete WBS hierarchy modal validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 1, 1);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing(WBSGlobals.wbsName);
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.clickWBSTab();
    await itemsPage.addWBSAttributeToACLItem(WBSGlobals.wbsName, 3, 1);
    await itemsPage.clickLibrariesBreadCrumb();
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.clickAWBSTable(WBSGlobals.wbsName);
    await wbsItemsPage.clickWBSHierarchyMoreDeleteOption(0);
  });

  afterAll(async () => {
    await wbsItemsPage.clickOkButtonOnTheCantDeleteWBSHierarchyModal();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the title of Cannot Delete WBS Hierarchy Modal", async () => {
    expect(await wbsItemsPage.getCantDeleteWBSModalTitle()).toBe(jsonWBSItemsData.cantDeleteWBS.title);
  });

  it("Test02 - Verify the description of Cannot Delete WBS Hierarchy Modal", async () => {
    expect(await wbsItemsPage.getCantDeleteWBSModalDescription()).toBe(jsonWBSItemsData.cantDeleteWBS.description);
  });

});