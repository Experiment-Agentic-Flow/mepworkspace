import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { browser } from 'protractor';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonCommon = require('../../../../common/testData/data.json');

describe('Estimate WBS level name text input field - allowed characters check', () => {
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

  it('Test01 - Leading and trailing spaces should be trimmed from a estimate WBS level name text input field', async () => {
    await estimateWbsCreationPage.editEstimateWBSLevelNameTextInputField(0, jsonCommon.textInput.leadingTrailingSpace);
    await estimateWbsCreationPage.getExistingEstimateWBSLevelNamesList();
    expect(await EstimateWBSGlobals.estimateWBSLevelNames[0]).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Estimate WBS level name text input field should accept alphanumeric characters', async () => {
    await estimateWbsCreationPage.enterEstimateWBSLevelNameValue(0, generateUniqueName(35, 'alphanumeric'));
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomBlue(0)).toBe(true);
  });

  it('Test03 - Estimate WBS level name text input field should accept all the special characters', async () => {
    await estimateWbsCreationPage.enterEstimateWBSLevelNameValue(0, jsonCommon.textInput.specialCharacters);
    expect(await estimateWbsCreationPage.isEstimateWBSLevelNameTextInputFieldBorderBottomBlue(0)).toBe(true);
  });
});
