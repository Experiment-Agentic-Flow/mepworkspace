import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { EstimateWBSCreationPage } from "../../../pages/estimate-wbs-creation.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonCommon = require('../../../../common/testData/data.json');

describe("Estimate wbs name text input field - Blank field validation", () => {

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

  it('Test01 - Upon clearing the estimate wbs name text input field no error message should be displayed', async () => {
    await estimateWbsCreationPage.clearEstimateWBSNameInputText();
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - The user shouldn't be allowed to tab out of the estimate wbs name text input field by leaving it blank", async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the required field error string displayed upon leaving the estimate wbs name text input field blank', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateWbsCreationPage.getEstimateWBSNameErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it('Test04 - Create button should be in the disabled state when there is a required field error in the estimate wbs name text input field', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - The user should be allowed to access other components in the page when there is an error in the estimate wbs name text input field", async () => {
    await estimateWbsCreationPage.clickPlusSpinner();
    expect(await estimateWbsCreationPage.getEstimateWBSHierarchyLevels()).toBe(2);
  });

  it("Test06 - Make sure that the required field error is still retained with the estimate wbs name text input field even after accessing the other components in the page", async () => {
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomRed()).toBe(true);
  });

  it("Test07 - Create button should remain to be in the disabled state until the user rectifies the mandatory field error message", async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

});