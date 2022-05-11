import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { async } from 'q';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';

const jsonCommon = require('../../../../common/testData/data.json');
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Min & Max length validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
  });

  afterAll(async () => {
    await estimateGridPage.clickViewModalCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the view name text input field has no minimum length restrictions", async () => {
    await estimateGridPage.editViewName(generateUniqueName(1));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB); 
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - The view name text input field has to accept upto 100 characters", async () => {
    await estimateGridPage.editViewName(generateUniqueName(100));
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  })

  it("Test03 - The view name text input field must be no more than 100 characters long", async () => {
    await estimateGridPage.editViewName(generateUniqueName(110));
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - The maximum length error string has to be displayed upon typing in 101th character in the view name text input field", async () => {
    expect(await estimateGridPage.getViewModalErrorString()).toBe(jsonCommon.errorString.maxLength100char);
  });

  it('Test05 - Save button should be in the disabled state when there is a max length error in the view name field', async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
  });

  it("Test06 - On clearing the 101th character max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Save button should get enabled once the user rectifies the error", async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(true);
  });

});