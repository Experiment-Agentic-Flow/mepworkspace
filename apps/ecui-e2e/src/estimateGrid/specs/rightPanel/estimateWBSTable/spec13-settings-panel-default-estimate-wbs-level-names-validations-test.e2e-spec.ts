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

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const wbsLevelName: string = generateUniqueName(4);

describe('Gear Panel estimate WBS default level names validations', () => {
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

  it('Test01 - Estimate WBS level names populated in the settings panel should match with the ones that were defined during the creation of estimate WBS', async () => {
    expect(await estimateWBSLandingPage.getExistingEstimateWBSLevelNamesListFromGearPanel()).toEqual(
      jsonWBSItemsData.expectedText.defaultWBSLevelNames
    );
  });

  it('Test02 - Estimate WBS level name text input field should be user-editable', async () => {
    await estimateWBSLandingPage.editEstimateWBSLevelNameTextInputFieldGearPanel(0, wbsLevelName);
    expect(await estimateWBSLandingPage.getEstimateWBSLevelNameGearPanel(0)).toBe(wbsLevelName);
  });

  it('Test03 -  Changes made to the level names in the settings panel should get reflected in the estimate WBS Table', async () => {
    expect(await estimateWBSLandingPage.getEstimateWBSLevelNameValueFromWBSTable(0)).toBe(wbsLevelName);
  });

  it('Test04 -  The default WBS level name should be restored when the user tabs out of the level name field after clearing the existing value', async () => {
    await estimateWBSLandingPage.clearEstimateWBSLevelNameTextInputFieldGearPanel(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateWBSLandingPage.getEstimateWBSLevelNameGearPanel(0)).toBe(
      jsonWBSItemsData.expectedText.defaultWBSLevelNames[0]
    );
  });
});
