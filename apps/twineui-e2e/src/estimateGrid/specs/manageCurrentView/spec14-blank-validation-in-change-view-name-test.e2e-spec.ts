import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllUserDefinedViewsUtil } from '../../utils/delete-all-user-defined-views-helper.util';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { protractor, browser } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe('Verify blank check in view popup input field', () => {
    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
        await estimateGridPage.clickManageGroupSort();
        await estimateGridPage.turnOnOrOffGroupByToggle(0);
        await estimateGridPage.saveCurrentViewAs(jsonEstimateGridData.availableViews.twineViews[0]);
        await estimateGridPage.clickChangeViewName();
    });

    afterAll(async () => {
        await estimateGridPage.clickViewPopupCancelButton();
        await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await deleteAllEstimatesUtil.deleteAllExistingEstimates();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

  it("Test01 - Upon clearing the change view popup input field no error message should be displayed", async () => {
    await estimateGridPage.clearViewPopupInputText();
    expect(await estimateGridPage.isChangeViewPopupInputFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - The user shouldn't be allowed to tab out from the change view popup input field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.isChangeViewPopupInputFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - User should be allowed to edit the change view popup input field when it is blank", async () => {
    await estimateGridPage.editViewName();
    expect(await estimateGridPage.isChangeViewPopupInputFieldBorderBottomBlue()).toBe(true);
  });
  
});