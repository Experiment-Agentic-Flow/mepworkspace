import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllUserDefinedViewsUtil } from '../../utils/delete-all-user-defined-views-helper.util';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { protractor, browser } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe('Verify duplicate check in view popup input field', () => {
    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
        await estimateGridPage.clickManageGroupSort();
        await estimateGridPage.turnOnOrOffGroupByToggle(0);
        await estimateGridPage.saveCurrentViewAs(jsonEstimateGridData.availableViews.twineViews[0]);
        await estimateGridPage.clickManageGroupSort();
        await estimateGridPage.turnOnOrOffGroupByToggle(0);
        await estimateGridPage.saveCurrentViewAs();
    });

    afterAll(async () => {
        await estimateGridPage.clickViewModalCancelButton();
        await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await deleteAllEstimatesUtil.deleteAllExistingEstimates();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it('Test01 - Verify the duplicate check', async () => {
        await estimateGridPage.clickChangeViewName();
        await estimateGridPage.editViewName(jsonEstimateGridData.availableViews.twineViews[0]);
        expect(await estimateGridPage.getViewPopupInputErrorString()).toBe(jsonEstimateGridData.errorString.duplicate);
    });

    it('Test02 - Verify the save button is disabled when there is an error', async () => {
        expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
    });

});
