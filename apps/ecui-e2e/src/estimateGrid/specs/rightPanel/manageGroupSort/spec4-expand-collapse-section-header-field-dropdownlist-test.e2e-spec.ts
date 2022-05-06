import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { GroupSortPage } from '../../../pages/group-sort.page';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Section header expand collapse validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.clickAddGroupSort();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - By default, all the section headers should be in the collapsed state', async () => {
    expect(await estimateGridPage.isAllTheInsertColumnModalFieldHeadersCollapsed()).toBe(true);
  });

  it('Test02 - The user can have multiple sections in the expanded state within the select field drop-down list', async () => {
    await estimateGridPage.expandAllWBSAndCostTypesSectionHeaders();
    expect(await estimateGridPage.isAllTheInsertColumnModalFieldHeadersExpanded()).toBe(true);
  });

  it('Test03 - The user should be able to collapse any section within the select field dropdown list by clicking on the respective section header', async () => {
    await estimateGridPage.collapseFieldHeaderInsertColumnModal('Labor');
    expect(await estimateGridPage.isFieldHeaderInsertColumnModalCollapsed('Labor')).toBe(true);
  });

  it('Test04 - The user should be able to expand any section within the select field dropdown list by clicking on the respective section header', async () => {
    await estimateGridPage.expandFieldHeaderInsertColumnModal('Labor');
    expect(await estimateGridPage.isAllTheInsertColumnModalFieldHeadersExpanded()).toBe(true);
  });
});
