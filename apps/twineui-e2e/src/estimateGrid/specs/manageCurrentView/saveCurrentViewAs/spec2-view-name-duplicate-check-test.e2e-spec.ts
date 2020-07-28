import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';
import { browser, protractor } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('View name duplicate check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    await estimateGridPage.editViewName();
    await estimateGridPage.clickViewPopupOkButton();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[5]);
    await estimateGridPage.selectContextMenuOption(
        jsonEstimateGridData.defaultColumns.incompleteTakeoff[2],
        jsonEstimateGridData.contextMenu.whenMoreThan1Column[2]
      );
    await estimateGridPage.clickSaveAs();
  });

  afterAll(async () => {
    await estimateGridPage.clickViewModalCancelButton();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the duplicate view name error message is not displayed until the user tabs out of the view name field upon editing', async () => {
    await estimateGridPage.editViewName(EstimateGridGlobals.viewName);
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - "Do you want to replace it?" prompt should not be displayed until the user tabs out of the view name text input field', async () => {
    expect(await estimateGridPage.isDoYouWantReplaceItPromptDisplayed()).toBe(false);
  });

  it('Test03 - Duplicate check has to be made as soon as the user tabs out of the view name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test04 - Verify the duplicate error string displayed under view name text input field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateGridPage.getViewModalErrorString()).toBe('"' + EstimateGridGlobals.viewName + '" ' + jsonEstimateGridData.errorString.duplicateViewNameSaveAs);
  });

  it('Test05 - "Do you want to replace it?" prompt should be displayed upon tabbing out of the view name field after entering a duplicate view name in the save current view as modal', async () => {
    expect(await estimateGridPage.isDoYouWantReplaceItPromptDisplayed()).toBe(true);
  });

  it('Test06 - By default, yes checkbox in the "Do you want to replace it?" prompt should be in the de-selected state', async () => {
    expect(await estimateGridPage.isYesCheckboxSelected()).toBe(false);
  });

  it('Test07 - Save button should be in the disabled state when there is a duplicate error under the view name text input field', async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
  });

  it('Test08 - View name text input field should be case insensitive', async () => {
    await estimateGridPage.editViewName(EstimateGridGlobals.viewName.toLocaleUpperCase());
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test09 - Selecting the checkbox should get rid of the duplicate view name error', async () => {
    await estimateGridPage.clickYesCheckbox();
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(false);
  });

  it('Test10 - Save button should be in the enabled state when the yes checkbox in the "Do you want to replace it?" prompt is selected', async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(true);
  });

  it('Test11 - Deselecting the checkbox should reintroduce the duplicate view name error', async () => {
    await estimateGridPage.clickYesCheckbox();
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(true);
  })

  it('Test12 - Deselecting the checkbox should disable the save button', async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
  });

  it('Test13 - Duplicate error message should disappear once the user rectifies the error', async () => {
    await estimateGridPage.editViewName();
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test14 - Ensure that the Save button is enabled once the user rectifies the duplicate error', async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(true);
  });
});
