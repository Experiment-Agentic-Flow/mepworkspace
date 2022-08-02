import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonCommon = require('../../../../common/testData/data.json');

describe('Estimate WBS level name text input field min and max length validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await estimateWbsCreationPage.clickEstimateWBSCreateNewButton();
    await estimateWbsCreationPage.editEstimateWBSHierarchyLevels(3);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that estimate WBS level name text input field has no min length restrictions', async () => {
    await estimateWbsCreationPage.editEstimateWBSLevelNameTextInputField(0, generateUniqueName(1));
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomRed(0)).toBe(false);
  });

  it('Test02 - Estimate WBS level name text input field has to accept upto 35 characters', async () => {
    await estimateWbsCreationPage.enterEstimateWBSLevelNameValue(0, generateUniqueName(35));
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomBlue(0)).toBe(true);
  });

  it('Test03 - Estimate WBS level name text input field must be no more than 35 characters long', async () => {
    await estimateWbsCreationPage.enterEstimateWBSLevelNameValue(0, generateUniqueName(200));
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomRed(0)).toBe(true);
  });

  it('Test04 - Verify the max length error string displayed under estimate WBS level name field', async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSLevelNameErrorString(0)).toBe(
      jsonCommon.errorString.maxLength35char
    );
  });

  it('Test05 - Create button should be in the disabled state when there is a max length error in a estimate WBS level name text input field', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test06 - On clearing the 36th character max length error message has to disappear in estimate WBS level name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomBlue(0)).toBe(true);
  });

  it('Test07 - Ensure that the create button is enabled once the user rectifies the max length error in estimate WBS level name field', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });
});
