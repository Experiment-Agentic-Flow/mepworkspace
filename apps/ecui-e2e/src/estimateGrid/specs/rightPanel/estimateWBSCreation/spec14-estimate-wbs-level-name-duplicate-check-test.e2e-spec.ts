import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser, protractor } from 'protractor';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonWBSCreationData = require('../../../../wbsCreationWizard/testData/data.json');

describe('Estimate WBS level name - Duplicate check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await estimateWbsCreationPage.clickEstimateWBSCreateNewButton();
    await estimateWbsCreationPage.addALevel();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Duplicate estimate WBS level names not permitted', async () => {
    await estimateWbsCreationPage.editEstimateWBSLevelNameTextInputField(
      0,
      jsonWBSCreationData.expectedText.defaultWBSLevelNames[1]
    );
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomRed(0)).toBe(true);
  });

  it('Test02 - Verify the duplicate estimate WBS level name error string displayed under the level name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNameErrorString(0)).toBe(
      jsonWBSCreationData.errorString.duplicateWBSLevel
    );
  });

  it('Test03 - Create button should be in the disabled state when there is a duplicate estimate WBS level error - Case 1', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test04 - Verify the number of duplicate estimate WBS level errors - Case 1', async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it('Test05 - User should be allowed to decrement the estimate WBS level by clicking on the minus spinner when there is a duplicate estimate WBS level error', async () => {
    await estimateWbsCreationPage.subtractALevel(jsonWBSCreationData.expectedText.defaultWBSLevelNames[1]);
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomRed(0)).toBe(false);
  });

  it('Test06 - Create button should get enabled once the user rectifies the duplicate estimate WBS level error', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it('Test07 - Check for level name uniqueness has to be made when the user clicks the plus spinner', async () => {
    await estimateWbsCreationPage.addALevel();
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomRed(1)).toBe(true);
  });

  it('Test08 - Verify the duplicate estimate WBS level name error string displayed under the newly added estimate WBS level name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.TAB);
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNameErrorString(0)).toBe(
      jsonWBSCreationData.errorString.duplicateWBSLevel
    );
  });

  it('Test09 - Create button should be in the disabled state when there is a duplicate estimate WBS level error - Case 2', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test10 - Verify the number of duplicate estimate WBS level errors - Case 2', async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it('Test11 - User should be allowed to increment the estimate WBS level by clicking on the plus spinner when there is a duplicate estimate WBS level error', async () => {
    await estimateWbsCreationPage.addALevel();
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomRed(2)).toBe(false);
  });

  it('Test12 - Make sure that the duplicate estimate WBS level name error is still retained', async () => {
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomRed(1)).toBe(true);
  });

  it('Test13 - Verify the number of duplicate estimate WBS level errors - Case 3', async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it('Test14 - Create button should remain to be in the disabled state when the user tries to increment the estimate WBS level by clicking on the spinner control when there is a duplicate error', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });
});
