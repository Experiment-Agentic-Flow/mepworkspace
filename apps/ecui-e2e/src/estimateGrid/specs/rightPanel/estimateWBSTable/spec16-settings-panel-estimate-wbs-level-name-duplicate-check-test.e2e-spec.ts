import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser, protractor } from 'protractor';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';

const jsonWBSItemsData = require('../../../../wbsTable/testData/data.json');
const jsonWBSCreationData = require('../../../../wbsCreationWizard/testData/data.json');

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

describe('Gear Panel Estimate WBS level name duplicate validations', () => {

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
        await createEstimateWBSUtil.createNewEstimateWBS(7);
        await estimateWBSLandingPage.addMultipleChildrenUnderEachParentLevel(1, 3, 1);
        await estimateWBSLandingPage.clickGearIcon();
    });

    afterAll(async () => {
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await deleteEstimatesUtil.deleteAllExistingEstimates();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it('Test01 - Duplicate estimate WBS level names not permitted', async () => {
        await estimateWBSLandingPage.editEstimateWBSLevelNameTextInputFieldGearPanel(0, jsonWBSItemsData.expectedText.defaultWBSLevelNames[1]);
        expect(await estimateWBSLandingPage.isEstimateWBSLevelNameBorderBottomRedGearPanel(0)).toBe(true);
    });

    it('Test02 - Verify the duplicate estimate WBS level name error string displayed in the settings panel', async () => {
        await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
        expect(await estimateWBSLandingPage.getWBSNameErrorStringGearPanel()).toBe(jsonWBSCreationData.errorString.duplicateWBSLevel);
    });

    it('Test03 - Verify the number of duplicate estimate WBS level name errors - Case 1', async () => {
        expect(await estimateWBSLandingPage.getEstimateWBSLevelNameDuplicateErrorsCountGearPanel()).toEqual(1);
    });

    it('Test04 - Estimate WBS level names should be case insensitive', async () => {
        await estimateWBSLandingPage.editEstimateWBSLevelNameTextInputFieldGearPanel(2, jsonWBSItemsData.expectedText.defaultWBSLevelNames[1].toLocaleUpperCase());
        expect(await estimateWBSLandingPage.isEstimateWBSLevelNameBorderBottomRedGearPanel(2)).toBe(true);
    });

    it('Test05 - Verify the number of duplicate estimate WBS level errors - Case 2', async () => {
        expect(await estimateWBSLandingPage.getEstimateWBSLevelNameDuplicateErrorsCountGearPanel()).toEqual(2);
    });

    it('Test06 - User should be able to access the estimate WBS name when there is an error in the estimate WBS levels container', async () => {
        const estimateWBSName = await generateUniqueName(4);
        await estimateWBSLandingPage.editEstimateWBSNameGearPanel(estimateWBSName);
        expect(await estimateWBSLandingPage.getEstimateWBSNameGearPanel()).toBe(estimateWBSName);
    });

    it('Test07 - Previous valid entry should be retained on re-opening the settings panel after clicking away/tabbing out from the settings panel when there are errors in the estimate WBS level container', async () => {
        await estimateWBSLandingPage.clickExpandCollapseIcon(0);
        await estimateWBSLandingPage.clickGearIcon();
        expect(await estimateWBSLandingPage.getExistingEstimateWBSLevelNamesListFromGearPanel()).toEqual(jsonWBSItemsData.expectedText.defaultWBSLevelNames);
    });

});