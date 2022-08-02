import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../estimateCreationWizard/utils/create-estimate-helper.util';
import { DeleteEstimatesUtil } from '../utils/delete-estimate-helper.util';
import { EstimateLandingPage } from '../pages/estimate-landing-page.page';
import { EstimateCreationGlobals } from '../../globals/estimate-creation-global';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateLandingPage = new EstimateLandingPage();

const jsonEstimateItemsData = require('../testData/data.json');

describe('Duplicate Estimate Modal Fundamental Check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimateIfThereIsNotOne();
  });

  afterAll(async () => {
    await estimateLandingPage.clickEstimateCancelConfModalDeleteButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the more - duplicate option should display the Duplicate Estimate modal to the user', async () => {
    await estimateLandingPage.clickEstimateMoreDuplicateOption(0, 0);
    expect(await estimateLandingPage.isEstimateDeleteConfModalDisplayed()).toBe(true);
  });

  it('Test02 - The title of Duplicate Estimate modal should be "Duplicate Estimate"', async () => {
    expect(await estimateLandingPage.getConfirmDeleteESTModalTitle()).toBe(
      jsonEstimateItemsData.duplicateEstimateModal.title
    );
  });

  it('Test03 - The description of Duplicate Estimate modal should be "Provide a new name for your duplicated estimate"', async () => {
    expect(await estimateLandingPage.getConfirmDeleteESTDialogDescription()).toBe(
      jsonEstimateItemsData.duplicateEstimateModal.description
    );
  });

  it('Test04 - By default, the estimate name textbox should display a name', async () => {
    expect(await estimateLandingPage.getTypeDeleteTextInputFieldValue()).toBe(
      EstimateCreationGlobals.estimateName + '_1'
    );
  });

  it('Test05 - The default cursor focus should be in the duplicate estimate name text input field', async () => {
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomBlue()).toBe(true);
  });

  it('Test06 - By default, ok button in the duplicate estimate modal should be in the enabled state', async () => {
    expect(await estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(true);
  });

  it('Test07 - By default, cancel button in the duplicate estimate modal should be in the enabled state', async () => {
    expect(await estimateLandingPage.isCancelButtonEnabled()).toBe(true);
  });
});
