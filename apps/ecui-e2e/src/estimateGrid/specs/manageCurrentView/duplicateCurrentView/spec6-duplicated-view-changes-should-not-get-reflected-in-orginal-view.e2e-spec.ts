import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { async } from 'q';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';

const jsonCommon = require('../../../../common/testData/data.json');
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Duplicated view changes should not be reflected in the orginal view', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[4]);
    await estimateGridPage.createADuplicateView();
    await estimateGridPage.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.subcontractorView[0],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[1]
    );
    await estimateGridPage.selectAFieldToBeInsertedOrSortOn(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
    await estimateGridPage.clickApplyButtonInsertColumnModal();
    await estimateGridPage.clickSaveOptionFromManageViews();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Changes made to the duplicated view layout should not affect the original view', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[4]);
    expect(await estimateGridPage.getGridColumnHeaders()).not.toContain(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
  });

});
