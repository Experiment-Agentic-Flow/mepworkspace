import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { browser, protractor } from 'protractor';
import { GroupSortPage } from '../../../pages/group-sort.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

let arr = [];

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Search Text Input Validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.clickAddGroupSort();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await estimateGridPage.expandAllWBSAndCostTypesSectionHeaders();
    arr = await estimateGridPage.getTheFlatListOfWBSAndCostTypesFields();
  });

  afterAll(async () => {
    await browser.refresh();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Appropriate suggestions has to be displayed when the user enters the search term', async () => {
    await estimateGridPage.enterSearchTermWBSAndCostTypeFields(
      1,
      jsonEstimateGridData.costTypesAndWBSFields.validSearchTerm
    );
    await estimateGridPage.getWBSAndCostTypesSuggestionsForGivenSearchTerm(
      arr,
      jsonEstimateGridData.costTypesAndWBSFields.validSearchTerm
    );
    expect(await estimateGridPage.getTheFlatListOfWBSAndCostTypesFields()).toEqual(
      EstimateGridGlobals.costTypesAndWBSSuggestionsForGivenSearchTerm
    );
  });

  it('Test02 - The user should be able to select a field to sort on from the suggested search results', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    expect(await groupSortPage.getSelectedGroupSortLabelsFromRightPanel()).toContain(
      jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[3]
    );
  });
});
