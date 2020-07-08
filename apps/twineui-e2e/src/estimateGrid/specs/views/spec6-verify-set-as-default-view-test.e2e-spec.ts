import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe('Verify Manage Current View Options', () => {
    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
        await estimateGridPage.clickManageGroupSort();
        await estimateGridPage.turnOnOrOffGroupByToggle(0);
        await estimateGridPage.saveAsOnlyIfCurrentViewIsAllDetailsView();
    });

    afterAll(async () => {
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await estimateGridPage.clickCancelButtonConfirmSaveModal();
        await deleteAllEstimatesUtil.deleteAllExistingEstimates();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it('Test01 - Make sure that the selected view is the default view in the current estimate', async () => {
        await estimateGridPage.clickSetAsDefaultViewFromManageViews();
        expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(
            EstimateGridGlobals.viewName
        );
    });

    it('Test02 - Ensure that the default view has also reflected in the existing estimates', async () => {
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await navigateToAnEstimateUtil.navigateToAnEstimate(1);
        expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(
            EstimateGridGlobals.viewName
        );
    });

    it('Test03 - Ensure that the default view has also displayed in the new estimate', async () => {
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(
            EstimateGridGlobals.viewName
        );
    });

    it('Test04 - Make sure that the Set as default view option is disabled in the new estimate', async () => {
        await estimateGridPage.clickAvailableViewsCombobox();
        await estimateGridPage.clickManageCurrentViewOption();
        expect(await estimateGridPage.isSetAsDefaultViewDisabled()).toBe(true);
    });

    it('Test05 - Verify whether the twine views are able to be set as default view', async () => {
        await estimateGridPage.clickAvailableViewsCombobox();
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
        await estimateGridPage.clickSetAsDefaultViewFromManageViews();
        expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(
            jsonEstimateGridData.availableViews.twineViews[0]
        );
    });

    it('Test06 - Ensure that the twine view which is being set as default view is also reflected in the existing estimates', async () => {
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await navigateToAnEstimateUtil.navigateToAnEstimate(1);
        expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(
            jsonEstimateGridData.availableViews.twineViews[0]
        );
    });

    it('Test07 - Ensure that the twine view which is being set as default view is displayed in the new estimate', async () => {
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(
            jsonEstimateGridData.availableViews.twineViews[0]
        );
    });

    it('Test08 - Verify that the user is able to define the view as default view, when the view has edited tag', async () => {
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[3]);
        await estimateGridPage.clickManageGroupSort();
        await estimateGridPage.turnOnOrOffGroupByToggle(0);
        await estimateGridPage.clickSetAsDefaultViewFromManageViews();
        expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(
            jsonEstimateGridData.availableViews.twineViews[3]
        );
    })


}); 