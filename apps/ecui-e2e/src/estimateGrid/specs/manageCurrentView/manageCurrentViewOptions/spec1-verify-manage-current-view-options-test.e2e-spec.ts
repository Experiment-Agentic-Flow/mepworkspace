import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { GroupSortPage } from '../../../pages/group-sort.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe('Verify Manage Current View Options', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
  });

  afterEach(async () => {
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
  });

  afterAll(async () => {
    await estimateGridPage.clickSaveOptionFromManageViews();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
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
