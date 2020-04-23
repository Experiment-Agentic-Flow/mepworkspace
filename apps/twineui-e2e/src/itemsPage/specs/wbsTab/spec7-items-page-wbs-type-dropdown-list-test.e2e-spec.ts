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

describe("WBS Type dropdown list validations", () => {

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

});