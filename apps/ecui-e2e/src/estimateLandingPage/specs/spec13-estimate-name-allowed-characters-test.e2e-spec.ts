import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../estimateCreationWizard/utils/create-estimate-helper.util';
import { DeleteEstimatesUtil } from '../utils/delete-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../utils/navigation-helper.util';
import { EstimateLandingPage } from '../pages/estimate-landing-page.page';
import { browser } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateLandingPage = new EstimateLandingPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Duplicate estimate modal validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimateIfThereIsNotOne();
    await estimateLandingPage.clickEstimateMoreDuplicateOption(0, 0);
  });

  afterAll(async () => {
    await estimateLandingPage.clickEstimateCancelConfModalDeleteButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Leading and trailling spaces should be trimmed from the estimate name field', async () => {
    await estimateLandingPage.editEstimateNameEstDuplicateModal(jsonCommon.textInput.leadingTrailingSpace);
    expect(await estimateLandingPage.getTypeDeleteTextInputFieldValue()).toBe(
      jsonCommon.expectedText.leadingTrailingSpace
    );
  });

  it('Test02 - The estimate name text input field should accept all characters', async () => {
    await estimateLandingPage.editEstimateNameEstDuplicateModal(jsonCommon.textInput.freeText);
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomRed()).toBe(false);
  });
});
