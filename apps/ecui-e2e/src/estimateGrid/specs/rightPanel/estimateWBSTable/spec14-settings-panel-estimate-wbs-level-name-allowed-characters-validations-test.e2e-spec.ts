import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util'; 
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser, protractor } from 'protractor';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';

const jsonCommon = require('../../../../common/testData/data.json');

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

describe('Gear Panel Estimate level WBS name allowed characters check', () => {

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
        await createEstimateWBSUtil.createNewEstimateWBS();
        await estimateWBSLandingPage.addMultipleChildrenUnderEachParentLevel(1, 3, 1);
        await estimateWBSLandingPage.clickGearIcon();
      });
    
      afterAll(async () => {
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await deleteEstimatesUtil.deleteAllExistingEstimates();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
      });

  it('Test01 - Leading and trailing spaces should be trimmed from estimate WBS level name text input field', async () => {
    await estimateWBSLandingPage.editEstimateWBSLevelNameTextInputFieldGearPanel(0, jsonCommon.textInput.leadingTrailingSpace);
    expect(await estimateWBSLandingPage.getEstimateWBSLevelNameGearPanel(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Estimate WBS level name text input field should accept alphanumeric characters', async () => {
    await estimateWBSLandingPage.enterEstimateWBSLevelNameValueGearPanel(0, generateUniqueName(35, "alphanumeric"));
    expect(await estimateWBSLandingPage.isEstimateWBSLevelNameBorderBottomBlueGearPanel(0)).toBe(true);
  });

  it('Test03 - Estimate WBS level name field should accept all the special characters', async () => {
    await estimateWBSLandingPage.enterEstimateWBSLevelNameValueGearPanel(0, jsonCommon.textInput.specialCharacters);
    expect(await estimateWBSLandingPage.isEstimateWBSLevelNameBorderBottomBlueGearPanel(0)).toBe(true);
  });
});