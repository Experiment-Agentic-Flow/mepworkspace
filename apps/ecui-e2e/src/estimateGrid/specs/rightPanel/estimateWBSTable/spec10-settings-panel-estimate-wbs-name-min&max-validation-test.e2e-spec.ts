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

describe('Gear Panel estimate WBS name min & max validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS();
    await estimateWBSLandingPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the estimate WBS name field has no min length restrictions', async () => {
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(generateUniqueName(1), protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomWhiteGearPanel()).toBe(true);
  });

  it('Test02 - Estimate WBS name field has to accept upto 35 characters', async () => {
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
    browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(generateUniqueName(35));
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it('Test03 - Estimate WBS name field must be no more than 35 characters long', async () => {
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
    browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(generateUniqueName(40));
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it('Test04 - Verify the max length error string displayed under the estimate WBS name field', async () => {
    expect(await estimateWBSLandingPage.getWBSNameErrorStringGearPanel()).toBe(jsonCommon.errorString.maxLength35char);
  });

  it('Test05 - On clearing the 36th character, max length error message has to disappear', async () => {
    browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });
});
