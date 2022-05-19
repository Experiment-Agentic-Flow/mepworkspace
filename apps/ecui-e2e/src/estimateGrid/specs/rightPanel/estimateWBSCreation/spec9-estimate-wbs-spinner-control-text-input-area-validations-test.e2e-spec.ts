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

describe("Estimate WBS spinner control validation", () => {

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

  it("Test01 - By default, Estimate WBS hierarchy levels value should be 1", async () => {
    await estimateWbsCreationPage.getEstimateWBSHierarchyLevels();
    expect(EstimateWBSGlobals.estimateWBSHierarchyLevels).toEqual(1);
  });

  it("Test02 - Estimate WBS hierarchy levels should be inline editable", async () => {
    await estimateWbsCreationPage.editEstimateWBSHierarchyLevels(5);
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNamesTextInputFieldsCount()).toEqual(5);
  });

  it("Test03 - Maximum supported estimate WBS hierarchy levels should be 7 when editing the estimate WBS hierarchy levels", async () => {
    await estimateWbsCreationPage.editEstimateWBSHierarchyLevels(9);
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNamesTextInputFieldsCount()).toEqual(5);
  });

  it("Test04 - The user should not be allowed to decrement the estimate WBS hierarchy levels less than 1 when editing the spinner control text input area", async () => {
    await estimateWbsCreationPage.editEstimateWBSHierarchyLevels(0);
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNamesTextInputFieldsCount()).toEqual(5);
  });

  it("Test05 - Clicking into the estimate WBS hierarchy levels text input area should change to display its edit status", async () => {
    await estimateWbsCreationPage.clickEstimateWBSHierarchyLevelsTextInputArea();
    expect(await estimateWbsCreationPage.isEstimateWBSHierarchyLevelsSpinnerBorderBottomBlue()).toBe(true);
  });

  it("Test06 - No error message should be displayed on clearing the estimate WBS hierarchy levels numeric input", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    expect(await estimateWbsCreationPage.isEstimateWBSHierarchyLevelsSpinnerBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Max supported levels reached error message has to be displayed when the user tries to enter a value which is greater than 7", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(9);
    expect(await estimateWbsCreationPage.isEstimateWBSHierarchyLevelsSpinnerBorderBottomRed()).toBe(true);
  });

  it("Test08 - Verify the max supported levels reached error string when the user tries to enter a numeric value which is greater than 7", async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSHierarchyLevelsSpinnerControlErrorString()).toBe(jsonWBSCreationData.errorString.maxSupportedLevels);
  });

  it("Test09 - Upon tabbing out, max supported levels reached error message should disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateWbsCreationPage.isEstimateWBSHierarchyLevelsSpinnerBorderBottomBlue()).toBe(true);
  });

  it("Test10 - Max length of estimate WBS hierarchy level text input area should be 1", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.DELETE, 33, protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNamesTextInputFieldsCount()).toEqual(3);
  });

  it("Test11 - Existing value should be retained even if the user clears the value and tabs out of the estimate WBS hierarchy levels", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.DELETE, protractor.Key.TAB);
    expect(await estimateWbsCreationPage.getEstimateWBSHierarchyLevels()).toEqual(3);
  });

  it("Test12 - When the user enters 0 into the estimate WBS hierarchy levels text input area no error message should be displayed", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.DELETE, 0);
    expect(await estimateWbsCreationPage.isEstimateWBSHierarchyLevelsSpinnerBorderBottomBlue()).toBe(true);
  });

});