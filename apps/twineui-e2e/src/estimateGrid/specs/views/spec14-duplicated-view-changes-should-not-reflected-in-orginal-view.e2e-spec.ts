import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { async } from 'q';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../common/utils/name-helper.util';

const jsonCommon = require('../../../common/testData/data.json');
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');

const arr = jsonEstimateGridData.defaultColumns.laborView;
describe('Duplicate view changes should not reflected in orginal view', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.createADuplicateView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.createADuplicateView();
    // await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    // await estimateGridPage.enterDuplicateViewName(jsonEstimateGridData.availableViews.twineViews[0]);
    // await estimateGridPage.clickSaveButtonInModel();
    // await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    // await estimateGridPage.enterDuplicateViewName();
    // await estimateGridPage.clickSaveButtonInModel();
  });

  beforeEach(async () => {
    await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
    await estimateGridPage.clickContextMenuOption(0);
    await estimateGridPage.selectAFieldToBeInserted(jsonEstimateGridData.costTypesAndWBSFields.laborFields[1]);
    await estimateGridPage.clickApplyButtonInsertColumnModal();
    await arr.splice(6, 0, jsonEstimateGridData.costTypesAndWBSFields.laborFields[1].toString());
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the duplicate view should not get reflect in another view', async () => {
    await estimateGridPage.selectAnUserDefinedView(jsonEstimateGridData.availableViews.twineViews[0]);
    expect(await estimateGridPage.getGridColumnHeaders()).not.toEqual(arr);
  });

});
