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

describe("Validate the expand/collpase functionality of WBS container", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createRequiredNoOfWBSesAndEnableTableSharing(5, 3);
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Expand/collapse icon for the WBS container has to be displayed once the number of WBSes exceeds the width of the container", async () => {
    await itemsPage.addMultipleWBSesToACostLibrary(6);
    expect(await itemsPage.isWBSContainerExpanded()).toBe(true);
  });

  it("Test02 - The user should be able to collapse the WBS container by clicking on the respective expand/collapse icon", async () => {
    await itemsPage.clickWBSContainerExpandCollapseIcon();
    expect(await itemsPage.isWBSContainerCollapsed()).toBe(true);
  });

  it("Test03 - The WBS container which is in the collapsed state should get expanded as soon as the user clicks the add WBS button", async () => {
    await itemsPage.clickAddWBSButton();
    expect(await itemsPage.isWBSContainerExpanded()).toBe(true);
  });
});