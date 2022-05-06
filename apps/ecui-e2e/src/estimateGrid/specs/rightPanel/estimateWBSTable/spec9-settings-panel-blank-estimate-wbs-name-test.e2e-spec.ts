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
import { EstimateCreationGlobals } from '../../../../globals/estimate-creation-global';
import { async } from 'q';

const jsonCommon = require('../../../../common/testData/data.json');

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const wbsLevelName: string = generateUniqueName(4);

describe('Blank estimate WBS name validations', () => {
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

  it('Test01 - Upon clearing the estimate WBS name no error message should be displayed', async () => {
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it('Test02 - Previous valid entry should be retained on re-opening the settings panel after clicking away/tabbing out from the settings panel when the estimate WBS name field is empty', async () => {
    await estimateWBSLandingPage.clickEstimateWBSCode(0);
    await estimateWBSLandingPage.clickGearIcon();
    expect(await estimateWBSLandingPage.getEstimateWBSNameGearPanel()).toBe(EstimateWBSGlobals.estimateWBSName);
  });

  it('Test03 - The user should not allowed to tab out of the estimate WBS name field by leaving it blank', async () => {
    await estimateWBSLandingPage.clearEstimateWBSNameGearPanel();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it('Test04 - Verify the required field error string displayed under the estimate WBS name field in the gear panel', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateWBSLandingPage.getWBSNameErrorStringGearPanel()).toBe(jsonCommon.errorString.requiredField);
  });

  it('Test05 - The user should be allowed to access other components in the gear panel when there is an error in the estimate WBS name field', async () => {
    await estimateWBSLandingPage.editEstimateWBSLevelNameTextInputFieldGearPanel(0, wbsLevelName);
    await estimateWBSLandingPage.getExistingEstimateWBSLevelNamesListFromGearPanel();
    expect(EstimateWBSGlobals.estimateWBSLevelNames[0]).toBe(wbsLevelName)
  });
});
