import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';
import { browser, protractor } from 'protractor';
import { async } from 'q';
import { GroupSortPage } from '../../../pages/group-sort.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('View name duplicate check miscellaneous', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    await estimateGridPage.editViewName();
    await estimateGridPage.clickViewPopupOkButton();
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
    await estimateGridPage.clickSaveAs();
  });

  afterAll(async () => {
    await estimateGridPage.clickViewModalCancelButton();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking the save button straight away as soon as the Save Current View As modal is opened, should trigger the duplicate view name error message', async () => {
    await estimateGridPage.clickViewPopupOkButton();
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test02 - Clicking the save button after entering a duplicate view name in the Save Current View As modal should display "Do you want to replace it?" prompt', async () => {
    expect(await estimateGridPage.isDoYouWantReplaceItPromptDisplayed()).toBe(true);
  });

  it('Test03 - By default, yes checkbox in the "Do you want to replace it?" prompt should be in the de-selected state', async () => {
    expect(await estimateGridPage.isYesCheckboxSelected()).toBe(false);
  });
});