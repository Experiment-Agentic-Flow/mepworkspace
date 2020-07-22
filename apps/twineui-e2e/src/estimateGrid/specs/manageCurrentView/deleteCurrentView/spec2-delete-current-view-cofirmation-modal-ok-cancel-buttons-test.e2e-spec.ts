import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { CreateNewUserDefinedViewUtil } from '../../../utils/create-new-user-defined-view-helper.util';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const naviageToAnEstimateUtil = new NavigateToAnEstimateUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();
const createNewUserDefinedViewUtil = new CreateNewUserDefinedViewUtil();

const jsonEstimateGridData = require('../../../testData/data.json');
const jsonCommon = require('../../../../common/testData/data.json');

describe('Confirm Delete Current View modal ok and cancel button validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    await estimateGridPage.editViewName();
    await estimateGridPage.clickViewPopupOkButton();
    await estimateGridPage.clickDeleteViewOptionFromManageViews();
  });

  afterEach(async () => {
    await estimateGridPage.clickDeleteCurrentViewModalCancelButton();
    await createNewUserDefinedViewUtil.createNewUserDefinedViewIfThereIsNotOne();
    await estimateGridPage.clickDeleteViewOptionFromManageViews();
  });

  afterAll(async () => {
    await estimateGridPage.clickDeleteCurrentViewModalCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Ok button on the Confirm Delete Current View should not be enabled upon typing something other than 'delete'", async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.specialCharacters);
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
  });

  it('Test02 - Ok button on the Confirm Delete Current View should not be enabled upon entering a empty string', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys('     ');
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
  });

  it("Test03 - Ok button on the Confirm Delete Current View should only be enabled upon entering 'delete'", async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete);
    expect(estimateGridPage.isSaveButtonViewModalEnabled()).toBe(true);
  });

  it('Test04 - Type delete text input field should be case insensitive', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete.toString().toUpperCase());
    expect(estimateGridPage.isSaveButtonViewModalEnabled()).toBe(true);
  });

  it('Test05 - Leading and trailing spaces should be trimmed from type delete text input field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.deleteWithLeadingTrailingSpace, protractor.Key.TAB);
    expect(estimateGridPage.getViewPopupInputText()).toBe(jsonCommon.textInput.delete);
  });

  it("Test06 - Clicking the Ok button after typing 'delete' into the type delete text input field should delete the Current View", async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete);
    await estimateGridPage.clickViewPopupOkButton();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(EstimateGridGlobals.viewName);
  });

  it("Test07 - Pressing the enter key after typing 'delete' into the type delete text input field should delete the current view from the estimate", async () => {
    await estimateGridPage.deleteViewByPressingEnterKeyAfterTypingInDeleteText();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(EstimateGridGlobals.viewName);
  });
});
