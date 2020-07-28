import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';
import { browser, protractor } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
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
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Upon replacing the existing view, the updated view should be in the selected state in the views combobox', async () => {
    await estimateGridPage.clickYesCheckbox();
    await estimateGridPage.clickViewPopupOkButton();
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(EstimateGridGlobals.viewName);
  });

  it('Test02 - Make sure that the existing view is replaced with the new changes upon selecting the yes checkbox from the "Do you want to replace it?" prompt', async () => {
    arr = await jsonEstimateGridData.defaultColumns.incompleteTakeoff;
    await arr.splice(2, 1);
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
  });

  it('Test03 - Make sure that there are no duplicate views under user defined views after replacing the existing view with the new one', async () => {
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toEqual([EstimateGridGlobals.viewName]);
  });
});
