import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { WBSGlobals } from "../../globals/wbs-global";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { NavigateToCLUtil } from "../../costLibraryCards/utils/navigation-helper.util";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { RemoveCostCenterOrWBS } from "../../itemsPage/utils/remove-cost-center-wbs-chip-from-settings-panel-of-a-library-helper.util";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";

const jsonCommon = require('../../common/testData/data.json');
const removeCostCenterOrWBS = new RemoveCostCenterOrWBS();

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costLibraryCardsPage = new CostLibraryCardsPage();


describe("WBS Hierarchy associated with CL Delete validation 2", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
  });

  beforeEach(async () => {
    await createNewWBSUtil.createNewWBSAndCLAndassignWBSToAnItem();
  });

  afterEach(async ()=> {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  // it("Test01 - Removing wbs from cl settings panel can able to delete", async () => {
  //   await removeCostCenterOrWBS.removeCCOrWBSFromTheSettingsPanelOfANewlyCreatedCL(WBSGlobals.wbsName);
  //   await systemLevelTablePage.expandWBS();
  //   await systemLevelTablePage.clickAWBSTable(WBSGlobals.wbsName);
  //   await wbsItemsPage.clickWBSHierarchyMoreButton(0);
  //   await wbsItemsPage.clickWBSHierarchyMoreDeleteOption(0);
  //   await browser.sleep(1000);
  //   await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
  //   await wbsItemsPage.clickWBSHierarchyDeleteConfModalDeleteButton();
  //   expect(await wbsItemsPage.retrieveCount()).toBe(1);
  // });

  it("Test02 - User can able to delete wbs's by deleting the associated CL", async () => {
    await costLibraryCardsPage.clickCLMoreButton(0);
    await costLibraryCardsPage.clickCLMoreDeleteOption(0);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await costLibraryCardsPage.clickCLDeleteConfModalDeleteButton();
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.clickAWBSTable(WBSGlobals.wbsName);
    await wbsItemsPage.clickWBSHierarchyMoreButton(0);
    await wbsItemsPage.clickWBSHierarchyMoreDeleteOption(0);
    await browser.sleep(1000);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await wbsItemsPage.clickWBSHierarchyDeleteConfModalDeleteButton();
    expect(await wbsItemsPage.retrieveCount()).toBe(1);
  });

});