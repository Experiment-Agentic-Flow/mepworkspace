import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util"; 
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { WBSCreationPage } from "../../../../wbsCreationWizard/pages/wbs-creation.page";
import { browser, protractor } from "protractor";
import { EstimateWBSCreationPage } from "../../../pages/estimate-wbs-creation.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const wbsCreationPage = new WBSCreationPage();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonWBSCreationData = require('../../../../wbsCreationWizard/testData/data.json');

describe("Estimate WBS minus spinner control validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await estimateWbsCreationPage.clickEstimateWBSCreateNewButton();
    await estimateWbsCreationPage.incrementEstimateWBSHierarchyLevelsFrom1To7();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be able to decrement the estimate WBS hierarchy levels by clicking on the minus spinner", async () => {
    await estimateWbsCreationPage.decrementEstimateWBSHierarchyLevelsFrom7to1();
    await estimateWbsCreationPage.getExistingEstimateWBSLevelNamesList();
    expect(EstimateWBSGlobals.estimateWBSLevelNames.length).toEqual(1);
  });

  it("Test02 - The user should not be allowed to decrement the estimate WBS hierarchy levels to a value which is less than 1 by clicking on the minus spinner", async () => {
    await estimateWbsCreationPage.clickMinusSpinner();
    expect(await estimateWbsCreationPage.getEstimateWBSHierarchyLevels()).toEqual(1);
  });

  it("Test03 - Ensure that there is at least one estimate WBS level name text input field even when the user tries to decrement the estimate WBS hierarchy levels to a value which is less than 1", async () => {
    await estimateWbsCreationPage.getExistingEstimateWBSLevelNamesList();
    expect(EstimateWBSGlobals.estimateWBSLevelNames.length).toEqual(1);
  });

});