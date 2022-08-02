import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../estimateCreationWizard/utils/create-estimate-helper.util';
import { DeleteEstimatesUtil } from '../utils/delete-estimate-helper.util';
import { EstimateLandingPage } from '../pages/estimate-landing-page.page';
import { browser, protractor } from 'protractor';
import { EstimateCreationGlobals } from '../../globals/estimate-creation-global';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateLandingPage = new EstimateLandingPage();

const jsonEstimateItemsData = require('../testData/data.json');
const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');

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

  it('Test01 - Make sure that the duplicate estimate name error message is not displayed until the user tabs out of the estimate name field', async () => {
    await estimateLandingPage.enterEstimateNameEstDuplicateModal(EstimateCreationGlobals.estimateName);
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Duplicate check has to be made as soon as the user tabs out of the estimate name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the duplicate estimate name error string displayed under the estimate name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await estimateLandingPage.getDuplicateEstimateNameErrorStringFromModal()).toBe(
      jsonEstimateCreationData.errorString.duplicateEstimateName
    );
  });

  it('Test04 - Ok button should be in the disabled state when there is duplicate estimate name error', async () => {
    expect(await estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(false);
  });

  it('Test05 - Duplicate estimate name error message should disappear once the user rectifies the error', async () => {
    await estimateLandingPage.editEstimateNameEstDuplicateModal();
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomRed()).toBe(false);
  });

  it('Test06 - Ok button should get enabled once the user rectifies the duplicate estimate name error', async () => {
    expect(await estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(true);
  });
});
