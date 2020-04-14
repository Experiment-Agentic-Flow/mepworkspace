import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { EstimateGridGlobals } from "../../../globals/estimate-grid-globals";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe("Verify the default setup of Add Estimate Item dialog", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Sample Cost Library should be the default library", async () => {
    expect(await estimateGridPage.getSelectedCLNameAddEstItemDialog()).toBe(jsonCommon.sampleCLAndWBSes.costLibrary);
  });

  it("Test02 - Uniformat should be the default WBS", async () => {
    expect(await estimateGridPage.getSelectedWBSNameAddEstItemDialog()).toBe(jsonCommon.sampleCLAndWBSes.wbses[0]);
  });

  it("Test03 - In the left pane, appropriate WBS tree should be populated", async () => {
    await estimateGridPage.getParentWorkBreakdownsOfASelectedWBSHeader(jsonCommon.sampleCLAndWBSes.wbses[0], 1);
    expect(await estimateGridPage.getWBSTreeItemCodeAndDesInCollapsedStateFromLeftPane()).toEqual(EstimateGridGlobals.parentWorkBreakdownsCodeAndDesLeftPane);
  });

  it("Test04 - In the left pane, WBS tree should be in the collapsed state by default", async () => {
    expect(await estimateGridPage.isWBSTreeInTheLeftPaneCollapsed()).toBe(true);
  });

  it("Test05 - The middle pane should be blank by default", async () => {
    expect(await estimateGridPage.isMiddlePaneBlank()).toBe(true);
  });

  it("Test06 - Takeoff Items pane should be empty by default", async () => {
    expect(await estimateGridPage.getTakeoffItemsCountFromHeader()).toEqual(0);
  });

});