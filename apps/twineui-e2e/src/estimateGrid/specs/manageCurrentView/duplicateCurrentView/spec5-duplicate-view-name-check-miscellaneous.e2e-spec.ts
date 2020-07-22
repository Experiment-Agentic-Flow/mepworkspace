import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { async } from 'q';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';

const jsonCommon = require('../../../common/testData/data.json');
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe('Duplicate check - miscellaneous', () => {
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
    await estimateGridPage.clickViewModalCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Default view name populated in the duplicate current view modal has to be checked for duplicate', async () => {
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(true);
  });
  
});
