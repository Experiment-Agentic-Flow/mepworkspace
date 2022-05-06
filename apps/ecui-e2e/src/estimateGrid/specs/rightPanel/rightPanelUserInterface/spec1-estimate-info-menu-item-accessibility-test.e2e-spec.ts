import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { async } from "q";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();

const jsonEstimateGridData = require('../../../testData/data.json');

describe("Estimate Info- Right Panel accessibility test", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking on the Estimate info icon should display the estimate info panel", async () => {
    await estimateRightPanelPage.clickEstimateInfoIconFromRightPanel();
    expect(await estimateRightPanelPage.getSidePanelTitle()).toBe(jsonEstimateGridData.rightPanel.estimateInfoPanelTitle);
  });

  it("Test02 - Make sure that the estimate info menu icon's border is highlighted when the estimate info panel is open", async () => {
    expect(await estimateRightPanelPage.isAMenuIconInSelectedState(jsonEstimateGridData.rightPanel.estimateInfoPanelTitle)).toBe(true);
  })

  it("Test03 - Clicking on the estimate WBS icon should display the estimate WBS panel", async () => {
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    expect(await estimateRightPanelPage.getSidePanelTitle()).toBe(jsonEstimateGridData.rightPanel.estimateWBSLevelPanelTitle);
  });

  it("Test04 - Make sure that the estimate WBS menu icon's border is highlighted when the estimate WBS panel is open", async () => {
    expect(await estimateRightPanelPage.isAMenuIconInSelectedState(jsonEstimateGridData.rightPanel.estimateWBSLevelPanelTitle)).toBe(true);
  });

});