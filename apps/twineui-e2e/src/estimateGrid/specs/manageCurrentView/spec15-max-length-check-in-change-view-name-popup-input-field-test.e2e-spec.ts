import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllUserDefinedViewsUtil } from '../../utils/delete-all-user-defined-views-helper.util';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { protractor, browser } from 'protractor';
import { generateUniqueName } from "../../../common/utils/name-helper.util";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe("Max length check in change view name input field", () => {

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
        await estimateGridPage.clickViewModalCancelButton();
        await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await deleteAllEstimatesUtil.deleteAllExistingEstimates();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

  it("Test01 - Change view name popup input field has to accept upto 100 characters", async () => {
    await estimateGridPage.editViewName(generateUniqueName(100)); 
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Change view name popup input field must be no more than 100 characters log", async () => {
    await estimateGridPage.editViewName(generateUniqueName(101));
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string", async () => {
    expect(await estimateGridPage.getViewPopupInputErrorString()).toBe(jsonCommon.errorString.maxLength100char);
  });

  it("Test04 - Save button should be in the disabled state", async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
  });

  it("Test05 - On clearing the 101st character max length error message has to disappear", async () => {
    await estimateGridPage.clickViewPopupInputText();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Save button should be in the enable state", async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(true);
  });

});