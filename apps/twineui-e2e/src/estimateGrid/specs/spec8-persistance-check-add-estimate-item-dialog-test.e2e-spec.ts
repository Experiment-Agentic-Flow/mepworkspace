import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../pages/estimate-grid.page";
import { browser, protractor } from "protractor";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { EstimateGridGlobals } from "../../globals/estimate-grid-globals";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonEstimateGridData = require('../testData/data.json');

describe("Add Estimate Item dialog persistance check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    // await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    // await createNewLibraryUtil.createNewLibraryWithDesiredWBSAndEnableLibrarySharing(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
    // await estimateGridPage.selectACLFromCLDropDownListAddEstItemDialog(CLCreationGlobals.costLibraryName);
    await estimateGridPage.clickExpandCollapseIconWBSPane(4);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await estimateGridPage.getSelectedMinorCodeFromLeftPane();
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Reopening the Add Estimate Item dialog again should retain the CL selection made by the user before hitting the cancel button", async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await estimateGridPage.clickAddItemsButton();
    expect(await estimateGridPage.getSelectedCLNameAddEstItemDialog()).toBe(jsonCommon.sampleCLAndWBSes.costLibrary);
  });

  it("Test02 - Reopening the Add Estimate Item dialog again should retain the WBS selection made by the user before hitting the cancel button", async () => {
    expect(await estimateGridPage.getSelectedWBSNameAddEstItemDialog()).toBe(jsonCommon.sampleCLAndWBSes.wbses[0]);
  });

  it("Test03 - Reopening the Add Estimate Item dialog again should resemble the exact WBS pane view the user left before hitting the cancel button", async () => {
    expect(await estimateGridPage.isAWBSMinorDisplaysItsSelectedState(EstimateGridGlobals.selectedWBSMinor)).toBe(true);
  });

  it("Test04 - Reopening the Add Estimate Item dialog again should resemble the exact middle pane view the user left before hitting the cancel button", async () => {
    expect(await estimateGridPage.getCLItemDesFromMiddlePane()).toEqual(jsonEstimateGridData.middlePaneCLItems.G1010SiteClearing);
  });

  it("Test05 - Upon reopening the Add Estimate Item dialog previously added Takeoff items has to be retained", async () => {
    expect(await estimateGridPage.getListOfTakeOffItems()).toContain(EstimateGridGlobals.selectedWBSMinorCode + ":" + EstimateGridGlobals.clItemSelectedThroughDoubleClick);
  });
});