import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { SystemLevelTablePage } from '../../../../systemLevelTable/pages/system-level-table.page';
import { SLTGlobals } from '../../../../globals/system-level-table-global';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const systemLevelTablePage = new SystemLevelTablePage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();
const jsonWBSCreationData = require('../../../../wbsCreationWizard/testData/data.json');

describe('WBS GearPanel estimate WBS name duplicate validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.getTheNameOfAnyExistingWBSTable();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS();
    await estimateWBSLandingPage.clickEstimateWBSBreadcrumb();
    await estimateWbsCreationPage.getTheNameOfAnyExistingEstimateWBSTable();
    await createEstimateWBSUtil.createNewEstimateWBS();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the duplicate estimate WBS name error message is not displayed until the user tabs out of the name field', async () => {
    await estimateWBSLandingPage.clickGearIcon();
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
    browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(EstimateWBSGlobals.existingEstimateWBSTableName);
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it('Test02 - Duplicate check has to be made as soon as the user tabs out of the estimate WBS name text input field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await browser.sleep(1000);
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it('Test03 - Estimate WBS name cannot be the same as existing system WBS name', async () => {
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
    browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(SLTGlobals.existingWBSTableName, protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it('Test04 - Verify the duplicate error string displayed under estimate WBS name text input field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateWBSLandingPage.getWBSNameErrorStringGearPanel()).toBe(
      jsonWBSCreationData.errorString.duplicateWBSName
    );
  });

  it('Test05 - Estimate WBS name text input field should be case insensitive', async () => {
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
    browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(EstimateWBSGlobals.existingEstimateWBSTableName.toLocaleLowerCase(), protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it('Test06 - Duplicate error message should disappear once the user rectifies the error', async () => {
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
    browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(generateUniqueName(9), protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomRedGearPanel()).toBe(false);
  });
});
