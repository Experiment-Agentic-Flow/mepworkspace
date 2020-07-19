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

describe('Duplicate name checking by created the same name duplicated validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.turnOnOrOffGroupByToggle(0);
    await estimateGridPage.saveAsOnlyIfCurrentViewIsAllDetailsView(
      jsonEstimateGridData.availableViews.twineViews[0] + ' (Duplicate)'
    );
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
  });

  afterAll(async () => {
    await estimateGridPage.clickCancelButtonInModel();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the duplicate name should throw the error while tab out from the name field', async () => {
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.isModelInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test02 - Verify the duplicate error string', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateGridPage.getModelErrorString()).toBe(jsonEstimateGridData.errorString.duplicateViewName);
  });

  it('Test03 - Save button should be in the disabled state when there is a duplicate error in the name field', async () => {
    expect(await estimateGridPage.isSaveButtonModalEnabled()).toBe(false);
  });
});
