import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { async } from 'q';
import { browser, protractor } from 'protractor';

const jsonCommon = require('../../../common/testData/data.json');
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe('Blank duplicate view name validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
  });

  afterAll(async () => {
    await estimateGridPage.clickCancelButtonInModel();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Upon clearing the duplicate view name no error message should be displayed', async () => {
    await estimateGridPage.clearDuplicateViewNameInModel();
    expect(await estimateGridPage.isModelInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - The user should not be allowed to tab out from the duplicate view name field by leaving it blank', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.isModelInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the required field error string', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateGridPage.getModelErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it('Test04 - Save button should be in the disabled state when there is a required field error in the name field', async () => {
    expect(await estimateGridPage.isSaveButtonModalEnabled()).toBe(false);
  });
});
