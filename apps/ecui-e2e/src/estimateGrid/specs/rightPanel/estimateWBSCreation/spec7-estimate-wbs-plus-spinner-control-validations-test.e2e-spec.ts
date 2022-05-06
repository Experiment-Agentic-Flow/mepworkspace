import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util"; 
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { EstimateGridGlobals } from "../../../../globals/estimate-grid-globals";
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

describe("Estimate WBS plus spinner control validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await estimateWbsCreationPage.clickEstimateWBSCreateNewButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be able to increment the estimate WBS hierarchy levels by clicking on the plus spinner", async () => {
    await estimateWbsCreationPage.incrementEstimateWBSHierarchyLevelsFrom1To7();
    expect(await estimateWbsCreationPage.getExistingEstimateWBSLevelNamesList()).toEqual(jsonWBSCreationData.expectedText.defaultWBSLevelNames);
  });

  it("Test02 - The user should not be allowed to increment the estimate WBS hierarchy levels beyond 7 by clicking on the plus spinner", async () => {
    await estimateWbsCreationPage.clickPlusSpinner();
    expect(await estimateWbsCreationPage.isEstimateWBSHierarchyLevelsSpinnerBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max supported levels reached error string when the user tries to increment the level count beyond the maximum level", async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSHierarchyLevelsSpinnerControlErrorString()).toBe(jsonWBSCreationData.errorString.maxSupportedLevels);
  });

  it("Test04 - Create button should be in the disabled state when the max supported levels reached error string is displayed", async () => {
    expect(estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - Make sure that estimate WBS hierarchy levels is not incremented by one when the user tries to increment the level count beyond 7", async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSHierarchyLevels()).toEqual(7);
  });

  it("Test06 - Estimate WBS level name text input fields should not be incremented by one when the user tries to increment the level count beyond 7", async () => {
    expect(await estimateWbsCreationPage.getExistingEstimateWBSLevelNamesList()).toEqual(jsonWBSCreationData.expectedText.defaultWBSLevelNames);
  });

  it("Test07 - On Focus out, max supported levels reached error string should disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateWbsCreationPage.isEstimateWBSHierarchyLevelsSpinnerBorderBottomWhite()).toBe(true);
  });

  it("Test08 - On focus out, previous applicable value should be retained when the user tries to increment the level count beyond 7", async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSHierarchyLevels()).toEqual(7);
  });

  it("Test09 - Create button should get enabled once the user rectifies the max supported levels reached error", async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});