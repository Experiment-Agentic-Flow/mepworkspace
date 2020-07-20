import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllUserDefinedViewsUtil } from '../../utils/delete-all-user-defined-views-helper.util';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { protractor, browser } from 'protractor';
import { generateUniqueName } from "../../../common/utils/name-helper.util";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe('Verify allowed characters check in view popup input field', () => {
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

    it("Test01 - Leading and trailing spaces should be trimmed from the change view popup input field", async () => {
        await estimateGridPage.editViewName(jsonCommon.textInput.leadingTrailingSpace);
        await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        await estimateGridPage.getViewPopupInputText();
        expect(EstimateGridGlobals.viewName).toBe(jsonCommon.expectedText.leadingTrailingSpace);
    });

    it("Test02 - Change view popup input field should accept alphanumeric characters", async () => {
        await estimateGridPage.editViewName(generateUniqueName(20, "alphanumericCharacters"));
        await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        expect(await estimateGridPage.isChangeViewPopupInputFieldBorderBottomWhite()).toBe(true);
    });

    it("Test03 - Change view popup input field should accept all the special characters", async () => {
        await estimateGridPage.editViewName(jsonCommon.textInput.specialCharacters);
        await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        expect(await estimateGridPage.isChangeViewPopupInputFieldBorderBottomWhite()).toBe(true);
    });

});
