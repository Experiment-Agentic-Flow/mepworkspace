import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';

const jsonCommon = require('../../../../common/testData/data.json');

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

describe('Gear Panel estimate WBS name allowed characters check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS();
    await estimateWBSLandingPage.clickGearIcon();
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Leading and trailing spaces should be trimmed from the estimate WBS name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.leadingTrailingSpace, protractor.Key.TAB);
    expect(await estimateWBSLandingPage.getEstimateWBSNameGearPanel()).toBe(
      jsonCommon.expectedText.leadingTrailingSpace
    );
  });

  it('Test02 - Estimate WBS name field should accept alphanumeric characters', async () => {
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(generateUniqueName(35, 'alphanumeric'));
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it('Test03 - Estimate WBS name field should accept all the special characters', async () => {
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.specialCharacters);
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });
});
