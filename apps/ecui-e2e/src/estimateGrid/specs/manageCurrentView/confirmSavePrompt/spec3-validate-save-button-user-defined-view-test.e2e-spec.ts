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

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Validate save button when user is in user defined view', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.createADuplicateView();
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking the save button in the Confirm Save View modal should redirect the user to the view to which the user has intended to switch to', async () => {
    await estimateGridPage.clickConfirmSaveViewOkButton();
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(
      jsonEstimateGridData.availableViews.twineViews[0]
    );
  });

  it('Test02 - When the user is in a custom view, clicking the save button in the Confirm Save View modal should save the changes made to the view', async () => {
    await estimateGridPage.selectAnUserDefinedView(EstimateGridGlobals.viewName);
    await groupSortPage.clickManageGroupSort();
    expect(await groupSortPage.isGroupByToggleEnabled(0)).toBe(true);
  });
});
