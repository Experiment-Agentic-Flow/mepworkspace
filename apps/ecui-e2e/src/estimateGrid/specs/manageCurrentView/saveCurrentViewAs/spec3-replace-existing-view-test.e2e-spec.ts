import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';
import { browser, protractor } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

let arr: string[];

describe('Replace existing view', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    await estimateGridPage.editViewName();
    await estimateGridPage.clickViewPopupOkButton();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[5]);
    await estimateGridPage.selectContextMenuOption(
        jsonEstimateGridData.defaultColumns.incompleteTakeoff[2],
        jsonEstimateGridData.contextMenu.whenMoreThan1Column[2]
      );
    await estimateGridPage.clickSaveAs();
    await estimateGridPage.editViewName(EstimateGridGlobals.viewName);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  });

  afterAll(async () => {
    await estimateGridPage.clickViewModalCancelButton();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The replaced view has to be selected in the available views combobox upon clicking the save button in the Save Current View As modal', async () => {
    await estimateGridPage.clickYesCheckbox();
    await estimateGridPage.clickViewPopupOkButton();
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(EstimateGridGlobals.viewName);
  });

  it('Test02 - Make sure that an existing view is replaced by the current view which has unsaved changes upon selecting the yes checkbox from the "Do you want to replace it?" prompt', async () => {
    arr = await jsonEstimateGridData.defaultColumns.incompleteTakeoff;
    await arr.splice(2, 1);
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
  });

  it('Test03 - There should be no duplicate views after replacing an existing view by another view of same view category', async () => {
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toEqual([EstimateGridGlobals.viewName]);
  });
});
