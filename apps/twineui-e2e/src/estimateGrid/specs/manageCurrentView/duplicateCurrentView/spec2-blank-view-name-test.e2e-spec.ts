import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { async } from 'q';
import { browser, protractor } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe('Blank view name validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
  });

  afterAll(async () => {
    await estimateGridPage.clickViewModalCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Upon clearing the view name no error message should be displayed', async () => {
    await estimateGridPage.clearViewPopupInputText();
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - The user should not be allowed to tab out of the view name field by leaving it blank', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the required field error string displayed upon leaving the view name blank', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateGridPage.getViewModalErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it('Test04 - Save button should be in the disabled state when there is a required field error in the view name field', async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
  });
});
