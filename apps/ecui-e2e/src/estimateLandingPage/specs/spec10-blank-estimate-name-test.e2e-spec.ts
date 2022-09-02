import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../estimateCreationWizard/utils/create-estimate-helper.util';
import { DeleteEstimatesUtil } from '../utils/delete-estimate-helper.util';
import { EstimateLandingPage } from '../pages/estimate-landing-page.page';
import { browser, protractor } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateLandingPage = new EstimateLandingPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Blank estimate name check', () => {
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

  it('Test01 - Make sure that the required field error message is not displayed under the estimate name field until the user tabs away from it after clearing the existing estimate name', async () => {
    await estimateLandingPage.clearDuplicateEstimateModalTextInput();
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomBlue()).toBe(true);
  });

  it('Test02 - If the estimate name field is blank, then the required field error message should be displayed as soon as the tabs away from it', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the required field error string displayed under the estimate name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await estimateLandingPage.getDuplicateEstimateNameErrorStringFromModal()).toBe(
      jsonCommon.errorString.requiredField
    );
  });

  it('Test04 - Ok button should be in the disabled state when there is required field error in the estimate name field', async () => {
    expect(await estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(false);
  });

  it('Test05 - Required field error string should disappear as soon as the user rectifies the error', async () => {
    await estimateLandingPage.editEstimateNameEstDuplicateModal();
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomRed()).toBe(false);
  });

  it('Test06 - Ok button should get enabled once the user rectifies the required field error', async () => {
    expect(await estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(true);
  });
});
