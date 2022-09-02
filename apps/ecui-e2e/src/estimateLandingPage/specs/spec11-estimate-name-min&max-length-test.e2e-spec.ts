import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../estimateCreationWizard/utils/create-estimate-helper.util';
import { DeleteEstimatesUtil } from '../utils/delete-estimate-helper.util';
import { EstimateLandingPage } from '../pages/estimate-landing-page.page';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateLandingPage = new EstimateLandingPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Estimate name min and max length check', () => {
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

  it('Test01 - Make sure that the estimate name text input field has no minimum length restrictions', async () => {
    await estimateLandingPage.editEstimateNameEstDuplicateModal(generateUniqueName(1));
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomRed()).toBe(false);
  });

  it('Test02 - The estimate name text input field has to accept upto 256 characters', async () => {
    await estimateLandingPage.editEstimateNameEstDuplicateModal(generateUniqueName(256));
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomRed()).toBe(false);
  });

  it('Test03 - Estimate name must be no more than 256 characters long', async () => {
    await estimateLandingPage.clearDuplicateEstimateModalTextInput();
    await estimateLandingPage.enterEstimateNameEstDuplicateModal(generateUniqueName(280));
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomRed()).toBe(true);
  });

  it('Test04 - Verify the max length error string displayed under the estimate name field', async () => {
    expect(await estimateLandingPage.getDuplicateEstimateNameErrorStringFromModal()).toBe(
      jsonCommon.errorString.maxLength256char
    );
  });

  it('Test05 - Ok button should be in the disabled state when there is a max length error in the estimate name field', async () => {
    expect(await estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(false);
  });

  it('Test06 - Max length error message has to disappear when the user clears the 257th character', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomBlue()).toBe(true);
  });

  it('Test07 - Ok button should get enabled once the user rectifies the max length error in the estimate name field', async () => {
    expect(await estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(true);
  });
});
