import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';
import { async } from 'q';
import { GroupSortPage } from '../../../pages/group-sort.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Confirm Save View modal validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
  });

  afterAll(async () => {
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Confirm Save View prompt should be displayed when the user switches to a different view from a view which has got edited tag appended to it', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    expect(await estimateGridPage.getConfirmSaveViewPromptTitle()).toBe(jsonEstimateGridData.viewPopupTitle.confirmSavePrompt);
  });

  it('Test02 - Verfiy the confirm save view prompt description', async () => {
    expect(await estimateGridPage.getConfirmSaveViewDescription()).toBe(
      jsonEstimateGridData.viewPopupDescription.confirmSavePrompt + jsonEstimateGridData.availableViews.twineViews[0] + '"?'
    );
  });

  it('Test03 - By default, Save button should be in the enabled state', async () => {
    expect(await estimateGridPage.isConfirmSaveViewOkButtonEnabled()).toBe(true);
  });

  it('Test04 - By default, Cancel button should be in the enabled state', async () => {
    expect(await estimateGridPage.isConfirmSaveViewCancelButtonEnabled()).toBe(true);
  });

  it('Test05 - Clicking on the cancel button should remove the edited tag appended to the view name', async () => {
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(
      jsonEstimateGridData.availableViews.twineViews[1]
    );
  });

  it('Test06 - Clicking on the cancel button should not save the changes made to the view', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await groupSortPage.clickManageGroupSort();
    expect(await groupSortPage.isGroupByToggleEnabled(0)).toBe(false);
  });
});
