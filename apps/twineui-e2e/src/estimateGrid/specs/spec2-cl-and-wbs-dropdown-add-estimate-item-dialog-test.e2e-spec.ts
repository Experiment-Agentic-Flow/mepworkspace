import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../pages/estimate-grid.page";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { CLCardsGlobals } from "../../globals/cost-library-cards-global";
import { browser } from "protractor";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { WBSGlobals } from "../../globals/wbs-global";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const costLibraryCardsPage = new CostLibraryCardsPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonEstimateGridData = require('../testData/data.json');

// const jsonCommon = require('../../common/testData/data.json');
// const jsonEstimateGridData = require('../testData/data.json');

describe("Validate CL and WBS dropdown in the Add Estimate Item dialog", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await browser.navigate().refresh();
    await createNewLibraryUtil.createNewLibraryWithDesiredWBSAndCostCenterAndEnableLibrarySharing();
    await costLibraryCardsPage.getListOfOnlineLibraries();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  })

  it("Test01 - Clicking on the CL dropdown shows up the list of online cost libraries for selection", async () => {
    await estimateGridPage.clickCLDropdownAddEstItemDialog();
    await console.log("List from landing page" + CLCardsGlobals.onlineLibraries)
    expect(await estimateGridPage.getCLDropdownListItemsAddEstItemDialog()).toEqual(CLCardsGlobals.onlineLibraries);
  });

  it("Test02 - The user can select any of the online cost libraries from the CL dropdown list", async () => {
    await estimateGridPage.clickCLDropdownAddEstItemDialog();
    await estimateGridPage.selectACLFromCLDropDownListAddEstItemDialog(CLCreationGlobals.costCenterTextInputBar);
    expect(await estimateGridPage.getSelectedCLNameAddEstItemDialog()).toBe(CLCreationGlobals.costLibraryName + " (" + CLCreationGlobals.costCenterTextInputBar +")");
  });

  it("Test03 - Clicking on the WBS dropdown shows up the list of online WBSes that are attributed to the selected CL", async () => {
    await estimateGridPage.clickWBSDropdownAddEstItemDialog();
    expect(await estimateGridPage.getWBSDropdownListItemsAddEstItemDialog()).toBe(WBSGlobals.wbsName);
  });

  it("Test04 - Left pane should be blank if the user selects a WBS Type which has got no workbreakdowns defined under it", async () => {
    expect(await estimateGridPage.isLeftPaneBlank()).toBe(true);
  });

  it("Test05 - The first possible entry from the list of online WBSes that are attributed to the selected CL will be the default WBS", async () => {
    await estimateGridPage.selectACLFromCLDropDownListAddEstItemDialog(jsonCommon.sampleCLAndWBSes.costLibrary);
    expect(await estimateGridPage.getSelectedWBSNameAddEstItemDialog()).toBe(jsonCommon.sampleCLAndWBSes.wbses[0]);
  });

  it("Test06 - Based on the WBS selection made the left pane should be populated with the appropriate WBS tree(UniFormat)", async () => {
    expect(await estimateGridPage.getWBSTreeItemCodeAndDesInCollapsedStateFromLeftPane()).toEqual(jsonEstimateGridData.wbsTreeInCollapsedState.uniFormat);
  });

  it("Test07 - Based on the WBS selection made the left pane should be populated with the appropriate WBS tree(UniFormat) in the collpased state", async () => {
    expect(await estimateGridPage.isWBSTreeInTheLeftPaneCollapsed()).toBe(true);
  });

  it("Test08 - The user can select any of the online WBSes that are attributed to the selected CL from the WBS dropdown list", async () => {
    await estimateGridPage.selectAWBSFromWBSDropDownListAddEstItemDialog(jsonCommon.sampleCLAndWBSes.wbses[1]);
    expect(await estimateGridPage.getSelectedWBSNameAddEstItemDialog()).toBe(jsonCommon.sampleCLAndWBSes.wbses[1]);
  });

  it("Test09 - Based on the WBS selection made the left pane should be populated with the appropriate WBS tree(MasterFormat)", async () => {
    expect(await estimateGridPage.getWBSTreeItemCodeAndDesInCollapsedStateFromLeftPane()).toEqual(jsonEstimateGridData.wbsTreeInCollapsedState.masterFormat);
  });

  it("Test10 - Based on the WBS selection made the left pane should be populated with the appropriate WBS tree(MasterFormat) in the collpased state", async () => {
    expect(await estimateGridPage.isWBSTreeInTheLeftPaneCollapsed()).toBe(true);
  });

});