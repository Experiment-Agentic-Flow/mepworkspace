import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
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

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the Duplicate view option from the manage views should display the model', async () => {
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    expect(await estimateGridPage.isViewModelDisplayed()).toBe(true);
  });

  it('Test02 - Default tab focus should be on the view name input', async () => {
    expect(await estimateGridPage.isModelInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Default duplicate name input should be the current view name + (Duplicate)', async () => {
    expect(await estimateGridPage.getViewModelInputText()).toBe(
      jsonEstimateGridData.availableViews.twineViews[0] + ' (Duplicate)'
    );
  });

  it('Test04 - By default, Save button should be in the enable state', async () => {
    expect(await estimateGridPage.isSaveButtonModalEnabled()).toBe(true);
  });

  it('Test05 - By default, Cancel button should be in the enable state', async () => {
    expect(await estimateGridPage.isCancelButtonModalEnabled()).toBe(true);
  });
  
});
