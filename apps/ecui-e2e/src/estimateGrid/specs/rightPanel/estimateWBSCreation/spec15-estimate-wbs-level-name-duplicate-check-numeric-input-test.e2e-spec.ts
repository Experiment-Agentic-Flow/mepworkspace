import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { browser, protractor } from 'protractor';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonWBSCreationData = require('../../../../wbsCreationWizard/testData/data.json');

describe('Estimate WBS Levels - Duplicate check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await estimateWbsCreationPage.clickEstimateWBSCreateNewButton();
    await estimateWbsCreationPage.addALevel();
    await estimateWbsCreationPage.editEstimateWBSLevelNameTextInputField(
      0,
      jsonWBSCreationData.expectedText.defaultWBSLevelNames[2]
    );
    await estimateWbsCreationPage.editEstimateWBSLevelNameTextInputField(
      1,
      jsonWBSCreationData.expectedText.defaultWBSLevelNames[3]
    );
    await estimateWbsCreationPage.editEstimateWBSHierarchyLevels(4);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Check for level name uniqueness has to be made when the user enters a numeric input and tabs out of it', async () => {
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomRed(2)).toBe(true);
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomRed(3)).toBe(true);
  });

  it('Test02 - Verify the number of duplicate estimate WBS level errors - Case 4', async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNameDuplicateErrorsCount()).toEqual(2);
  });

  it('Test03 - Create button should be in the disabled state when there are duplicate estimate WBS level errors', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test04 - User should be allowed to access other level name text input fields when there is an error in the estimate WBS levels container', async () => {
    await estimateWbsCreationPage.clearEstimateWBSLevelNameTextInputField(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await estimateWbsCreationPage.getExistingEstimateWBSLevelNamesList();
    expect(await EstimateWBSGlobals.estimateWBSLevelNames[0]).toBe(
      jsonWBSCreationData.expectedText.defaultWBSLevelNames[0]
    );
  });

  it('Test05 - Verify the number of duplicate estimate WBS level errors - Case 5', async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it('Test06 - Make sure that the last available estimate WBS level text input field still has got duplicate error', async () => {
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomRed(3)).toBe(true);
  });

  it('Test07 - Create button should remain to be in the disabled state even when user clears one of the duplicate estimate WBS level name error', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test08 - User should be allowed to edit the estimate WBS table name even when there is an error in the estimate WBS level container', async () => {
    await estimateWbsCreationPage.editEstimateWBSName();
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test09 - Estimate WBS level names should be case insensitive', async () => {
    await estimateWbsCreationPage.editEstimateWBSLevelNameTextInputField(
      1,
      jsonWBSCreationData.textInput.wbsLevelCaseInsensitive
    );
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomRed(1)).toBe(true);
  });

  it('Test10 - Verify the number of duplicate estimate WBS level errors - Case 6', async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it('Test11 - Create button should remain to be in the disabled state until the user clears last available duplicate estimate WBS level name error', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test12 - User should be able to access the estimate wbs hierarchy levels numeric input area when there is an error in the estimate WBS levels container', async () => {
    await estimateWbsCreationPage.editEstimateWBSHierarchyLevels(1);
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNamesTextInputFieldsCount()).toEqual(1);
  });

  it('Test13 - Create button should get enabled once the user rectifies all the duplicate estimate WBS level errors', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });
});
