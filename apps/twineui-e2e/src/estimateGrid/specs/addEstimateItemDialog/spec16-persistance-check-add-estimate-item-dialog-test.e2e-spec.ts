import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { browser, protractor } from "protractor";
import { EstimateGridGlobals } from "../../../globals/estimate-grid-globals";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { CLCreationGlobals } from "../../../globals/cost-library-creation-global";
import { UserProfilePage } from "../../../userProfile/pages/user-profile.page";
import { LogInPage } from "../../../authenticate/pages/login.page";
import { WBSGlobals } from "../../../globals/wbs-global";
import { CostLibraryCardsPage } from "../../../costLibraryCards/pages/cost-library-cards.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const userProfilePage = new UserProfilePage();
const logInPage = new LogInPage();
const costLibraryCardsPage = new CostLibraryCardsPage();


const jsonCommon = require('../../../common/testData/data.json');
const jsonEstimateGridData = require('../../testData/data.json');

describe("Add Estimate Item dialog persistance check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 2, 1);
    await createNewLibraryUtil.createWithNewCLWithCLItems();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await estimateGridPage.selectACLFromCLDropDownListAddEstItemDialog(CLCreationGlobals.costLibraryName);
    // await estimateGridPage.clickExpandCollapseIconWBSPane(0);
    // await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    // await estimateGridPage.getSelectedMinorCodeFromLeftPane();
    // await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    await estimateGridPage.clickAddEstDialogCancelButton();
    await userProfilePage.clickSignOut();
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Reopening the Add Estimate Item dialog again should retain the CL selection made by the user before signing out", async () => {
    await estimateGridPage.navigateToNewlyCreatedEstimateAndClickAddItemsButton();
    expect(await estimateGridPage.getSelectedCLNameAddEstItemDialog()).toBe(CLCreationGlobals.costLibraryName);
  });

  it("Test02 - Reopening the Add Estimate Item dialog again should retain the WBS selection made by the user before signing out", async () => {
    expect(await estimateGridPage.getSelectedWBSNameAddEstItemDialog()).toBe(WBSGlobals.wbsName);
  });

  it("Test03 - The persisted CL choice should also reflect in all the estimates of the same user", async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    expect(await estimateGridPage.getSelectedCLNameAddEstItemDialog()).toBe(CLCreationGlobals.costLibraryName);
  });

  it("Test04 - The persisted WBS choice should also reflect in all the estimates of the same user", async () => {
    expect(await estimateGridPage.getSelectedWBSNameAddEstItemDialog()).toBe(WBSGlobals.wbsName);
  });

  it("Test05 - If either of the persisted choices is offline, show the first possible entry in the list as the active choice", async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    await estimateGridPage.navigateToNewlyCreatedEstimateAndClickAddItemsButton();
    expect(await estimateGridPage.getSelectedCLNameAddEstItemDialog()).toBe(jsonCommon.sampleCLAndWBSes.costLibrary);
  });

  // it("Test06 - Reopening the Add Estimate Item dialog again should resemble the exact WBS pane view the user left before signing out", async () => {
  //   expect(await estimateGridPage.isAWBSMinorDisplaysItsSelectedState(EstimateGridGlobals.selectedWBSMinor)).toBe(true);
  // });

  // it("Test07 - Reopening the Add Estimate Item dialog again should resemble the exact middle pane view the user left before signing out", async () => {
  //   expect(await estimateGridPage.getCLItemDesFromMiddlePane()).toEqual(jsonEstimateGridData.middlePaneCLItems.G1010SiteClearing);
  // });

  // it("Test08 - Upon reopening the Add Estimate Item dialog previously added Takeoff items has to be retained", async () => {
  //   expect(await estimateGridPage.getListOfTakeOffItems()).toContain(EstimateGridGlobals.selectedWBSMinorCode + ":" + EstimateGridGlobals.clItemSelectedThroughDoubleClick);
  // });
});