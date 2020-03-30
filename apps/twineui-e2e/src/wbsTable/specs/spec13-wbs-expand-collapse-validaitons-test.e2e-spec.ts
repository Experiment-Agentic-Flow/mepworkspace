import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const jsonWBSItemsData = require('../testData/data.json');

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

describe("WBS expand collapse validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
    await wbsItemsPage.addMultipleChildrenUnderAParentLevel(1, 3);
  });

  afterAll(async () => {
    await wbsItemsPage.clickModalCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Collapse all the child level by clicking on the parent level expand collapse icon", async () => {
    await wbsItemsPage.clickExpandCollapseIcon(0);
    expect(await wbsItemsPage.retrieveCount()).toBe(1);
  }); 

  it("Test02 - Expand all the child level by clicking on the parent level expand collapse icon", async () => {
    await wbsItemsPage.clickExpandCollapseIcon(0);
    expect(await wbsItemsPage.retrieveCount()).toBe(3);
  }); 

  it("Test03 - Collapse the node level by clicking on the child level expand collapse icon", async () => {
    await wbsItemsPage.clickExpandCollapseIcon(1);
    expect(await wbsItemsPage.retrieveCount()).toBe(2);
  });

  it("Test04 - Collapse the remining one child level by clicking on the parent level expand collapse icon", async () => {
    await wbsItemsPage.clickExpandCollapseIcon(0);
    expect(await wbsItemsPage.retrieveCount()).toBe(1);
  });

  it("Test05 - Expanding the parent level shows the collapsed child level not a node level", async () => {
    await wbsItemsPage.clickExpandCollapseIcon(0);
    expect(await wbsItemsPage.retrieveCount()).toBe(2);
  });

  it("Test06 - Expanding the child level shows the collapsed node level", async () => {
    await wbsItemsPage.clickExpandCollapseIcon(1);
    expect(await wbsItemsPage.retrieveCount()).toBe(3);
  });
});