import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { async } from 'q';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../common/utils/name-helper.util';

const jsonCommon = require('../../../common/testData/data.json');
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe('View name duplicate check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    await estimateGridPage.editViewName(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickViewPopupOkButton();
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
  });

  afterAll(async () => {
    await estimateGridPage.clickViewModalCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the duplicate view name error message is not displayed until the user tabs out of the view name field', async () => {
    await estimateGridPage.editViewName(jsonEstimateGridData.availableViews.twineViews[0]);
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Duplicate check has to be made as soon as the user tabs out of the view name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the duplicate error string displayed under view name text input field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateGridPage.getViewModalErrorString()).toBe(jsonEstimateGridData.errorString.duplicateViewName);
  });

  it('Test04 - Save button should be in the disabled state when there is a duplicate error under the view name text input field', async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
  });

  it('Test05 - View name text input field should be case insensitive', async () => {
    await estimateGridPage.editViewName(jsonEstimateGridData.availableViews.twineViews[0].toLocaleLowerCase());
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test06 - "Do you want to replace it?" prompt should not be displayed when the user clicks save button after enter a duplicate view name in the duplicate current view modal', async () => {
    expect(await estimateGridPage.isDoYouWantReplaceItPromptDisplayed()).toBe(false);
  });

  it('Test07 - Duplicate error message should disappear once the user rectifies the error', async () => {
    await estimateGridPage.editViewName();
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test08 - Ensure that the Save button is enabled once the user rectifies the duplicate error', async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(true);
  });

  it('Test09 - Duplicated view should be the selected view', async () => {
    await estimateGridPage.clickViewPopupOkButton();
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(EstimateGridGlobals.viewName);
  });

  it('Test10 - Duplicated view should be available under user defined views', async () => {
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });
});
