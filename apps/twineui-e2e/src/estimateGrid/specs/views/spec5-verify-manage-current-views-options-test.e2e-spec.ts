import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { browser } from 'protractor';
import { async } from 'q';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe('Verify Manage Current View Options', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
  });

  afterEach(async () => {
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.turnOnOrOffGroupByToggle(0);
  });

  afterAll(async () => {
    await estimateGridPage.clickSaveOptionFromManageViews();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Verify manage current view options displayed for a twine view', async () => {
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.clickManageCurrentViewOption();
    expect(await estimateGridPage.getListOfManageCurrentViewOptions()).toEqual(
      jsonEstimateGridData.manageCurrentViewOptions.twineViews
    );
  });

  it('Test02 - Verify manage current view options displayed for an user defined views', async () => {
    await estimateGridPage.saveAsOnlyIfCurrentViewIsAllDetailsView();
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.clickManageCurrentViewOption();
    expect(await estimateGridPage.getListOfManageCurrentViewOptions()).toEqual(
      jsonEstimateGridData.manageCurrentViewOptions.userDefinedViews
    );
  });
});
