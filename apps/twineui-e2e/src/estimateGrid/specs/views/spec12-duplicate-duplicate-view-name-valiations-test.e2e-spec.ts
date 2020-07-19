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

describe('Duplicate view name duplicate check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    await estimateGridPage.enterDuplicateViewName(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickSaveButtonInModel();
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
  });

  afterAll(async () => {
    await estimateGridPage.clickCancelButtonInModel();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the duplicate, the duplicate view name error message is not displayed until the user tabs out of the name field", async () => {
    await estimateGridPage.enterDuplicateViewName(jsonEstimateGridData.availableViews.twineViews[0]);
    expect(await estimateGridPage.isModelInputFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the duplicate view name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.isModelInputFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateGridPage.getModelErrorString()).toBe(jsonEstimateGridData.errorString.duplicateViewName);
  });

  it('Test04 - Save button should be in the disabled state when there is a duplicate error in the name field', async () => {
    expect(await estimateGridPage.isSaveButtonModalEnabled()).toBe(false);
  });

  it("Test05 - Duplicate view name should be case insensitive", async () => {
    await estimateGridPage.enterDuplicateViewName(jsonEstimateGridData.availableViews.twineViews[0].toLocaleLowerCase());
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.isModelInputFieldBorderBottomRed()).toBe(true);
  });

  it("Test06 - Duplicate error message should disappear once the user rectifies the error", async () => {
    await estimateGridPage.enterDuplicateViewName(generateUniqueName(1));
    expect(await estimateGridPage.isModelInputFieldBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Ensure that the Save button is enabled once the user rectifies the duplicate error", async () => {
    expect(await estimateGridPage.isSaveButtonModalEnabled()).toBe(true);
  });

});