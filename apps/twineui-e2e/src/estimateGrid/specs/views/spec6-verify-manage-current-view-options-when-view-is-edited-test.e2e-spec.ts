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

describe('Verify Manage Current View options displayed for a view which has Edited Tag appended to it', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
  });

  beforeEach(async () => {
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.turnOnOrOffGroupByToggle(0);
  });

  afterEach(async () => {
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.saveAsOnlyIfCurrentViewIsAllDetailsView();
  });

  afterAll(async () => {
    await estimateGridPage.clickSaveOptionFromManageViews();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Verify manage current view options displayed for a twine view which has edited tag appended to it', async () => {
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.clickManageCurrentViewOption();
    expect(await estimateGridPage.getListOfManageCurrentViewOptions()).toEqual(
      jsonEstimateGridData.manageCurrentViewOptions.twineViewsWhenEdited
    );
  });

  it('Test02 - Verify manage current view options displayed for an user defined views which has edited tag appended to it', async () => {
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.clickManageCurrentViewOption();
    expect(await estimateGridPage.getListOfManageCurrentViewOptions()).toEqual(
      jsonEstimateGridData.manageCurrentViewOptions.userDefinedViewsWhenEdited
    );
  });

});
