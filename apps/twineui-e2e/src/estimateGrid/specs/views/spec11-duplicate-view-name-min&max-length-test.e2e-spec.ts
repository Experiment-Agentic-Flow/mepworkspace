import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { async } from 'q';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from "../../../common/utils/name-helper.util"

const jsonCommon = require('../../../common/testData/data.json');
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe('Min & Max length validations', () => {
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

  it("Test01 - Make sure that duplicate view name field has no min length restrictions", async () => {
    await estimateGridPage.clearDuplicateViewNameInModel();
    await estimateGridPage.enterDuplicateViewName(generateUniqueName(1));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB); 
    expect(await estimateGridPage.isModelInputFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - Duplicate view name field has to accept upto 100 characters", async () => {
    await estimateGridPage.enterDuplicateViewName(generateUniqueName(100));
    expect(await estimateGridPage.isModelInputFieldBorderBottomBlue()).toBe(true);
  })

  it("Test03 - Duplicate view name field must be no more than 100 characters", async () => {
    await estimateGridPage.enterDuplicateViewName(generateUniqueName(110));
    expect(await estimateGridPage.isModelInputFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error string", async () => {
    expect(await estimateGridPage.getModelErrorString()).toBe(jsonCommon.errorString.maxLength100char);
  });

  it('Test05 - Save button should be in the disabled state when there is a max length error in the name field', async () => {
    expect(await estimateGridPage.isSaveButtonModalEnabled()).toBe(false);
  });

  it("Test06 - On clearing the 101th character max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateGridPage.isModelInputFieldBorderBottomBlue()).toBe(true);
  });

  it("Test08 - Save button should be in the enabled state", async () => {
    expect(await estimateGridPage.isSaveButtonModalEnabled()).toBe(true);
  });

});