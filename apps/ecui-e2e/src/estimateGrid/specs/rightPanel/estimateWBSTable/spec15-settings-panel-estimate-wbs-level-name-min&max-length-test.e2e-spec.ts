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

describe('Gear Panel Estimate WBS level name min & max validations', () => {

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

  it("Test01 - Make sure that estimate WBS level name text input field has no min length restrictions", async () => {
    await estimateWBSLandingPage.editEstimateWBSLevelNameTextInputFieldGearPanel(0, generateUniqueName(1));
    expect(await estimateWBSLandingPage.isEstimateWBSLevelNameBorderBottomRedGearPanel(0)).toBe(false);
  });

  it("Test02 - Estimate WBS level name text input field has to accept upto 35 characters", async () => {
    await estimateWBSLandingPage.clearEstimateWBSLevelNameTextInputFieldGearPanel(0);
    await estimateWBSLandingPage.enterEstimateWBSLevelNameValueGearPanel(0, generateUniqueName(35));
    expect(await estimateWBSLandingPage.isEstimateWBSLevelNameBorderBottomBlueGearPanel(0)).toBe(true);
  });

  it("Test03 - Estimate WBS level name text input field must be no more than 35 characters long", async () => {
    await estimateWBSLandingPage.clearEstimateWBSLevelNameTextInputFieldGearPanel(0);
    await estimateWBSLandingPage.enterEstimateWBSLevelNameValueGearPanel(0, generateUniqueName(200));
    expect(await estimateWBSLandingPage.isEstimateWBSLevelNameBorderBottomRedGearPanel(0)).toBe(true);
  });

  it("Test04 - Verify the max length error string displayed under estimate WBS level name field", async () => {
    expect(await estimateWBSLandingPage.getWBSNameErrorStringGearPanel()).toBe(jsonCommon.errorString.maxLength35char);
  });

  it("Test05 - On clearing the 36th character, max length error message has to disappear from the estimate WBS level name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateWBSLandingPage.isEstimateWBSLevelNameBorderBottomBlueGearPanel(0)).toBe(true);
  });
});