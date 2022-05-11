import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util'; 
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser, protractor } from 'protractor';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../../common/testData/data.json');
const jsonWBSItemsData = require('../../../../wbsTable/testData/data.json');

describe('Estimate WBS Duplicate code and description check for child level', () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS();
    await estimateWBSLandingPage.addMultipleChildrenUnderEachParentLevel(1, 3, 1);
    await estimateWBSLandingPage.getItemCodeAndDescriptionOfEstimateWorkBreakdown(1);
    await estimateWBSLandingPage.clickAddChildLevelButton(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - For Level 2 and Beyond, The item code, if it exists has to be unique among its siblings in the current branch', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(EstimateWBSGlobals.estimateWBSCode, protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSCodeFieldBorderBottomRed()).toBe(true);
  });

  it('Test02 - Verify the duplicate code error string', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateWBSLandingPage.getEstimateWBSCodeErrorString()).toBe(jsonCommon.errorString.duplicateCode);
  });

  it('Test03 - User should be allowed to tab out of the code field when it has an error message attached to it', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it('Test04 - For Level 2 and Beyond, If the code is not blank, the description need not be unique among its siblings in the current branch', async () => {
    browser.driver.switchTo().activeElement().sendKeys(EstimateWBSGlobals.estimateWBSDescription, protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomWhite()).toBe(true);
  });

  it('Test05 - For Level 2 and Beyond, WBS code should be case sensitive among its siblings in the current branch', async () => {
    await estimateWBSLandingPage.editEstimateWBSCode(EstimateWBSGlobals.estimateWBSCode.toUpperCase(), 2);
    expect(await estimateWBSLandingPage.isEstimateWBSCodeFieldBorderBottomWhite()).toBe(true);
  });

  it('Test06 - Upon editing, no error message should be displayed when the user clears the code', async () => {
    await estimateWBSLandingPage.clearEstimateWBSCode(2);
    expect(await estimateWBSLandingPage.isEstimateWBSCodeFieldBorderBottomBlue()).toBe(true);
  });

  it('Test07 - For Level 2 and Beyond, If the code is blank, the description must be unique among its siblings in the current branch', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    await estimateWBSLandingPage.clearEstimateWBSCode(1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it('Test08 - Verify the duplicate description error string', async () => {
    expect(await estimateWBSLandingPage.getEstimateWBSDescriptionErrorString()).toBe(jsonWBSItemsData.errorString.duplicateDescription);
  });

  it('Test09 - For Level 2 and Beyond, Description should be case sensitive among its siblings in the current branch', async () => {
    await estimateWBSLandingPage.editEstimateWBSDescription(EstimateWBSGlobals.estimateWBSDescription.toUpperCase(), 1);
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomWhite()).toBe(true);
  });

  it('Test10 - Level 3s across different hierarchy sets can have duplicate code', async () => {
    await estimateWBSLandingPage.clickExpandCollapseIcon(1);
    await estimateWBSLandingPage.getItemCodeAndDescriptionOfEstimateWorkBreakdown(2);
    await estimateWBSLandingPage.clickAddChildLevelButton(2);
    await browser.driver.switchTo().activeElement().sendKeys(EstimateWBSGlobals.estimateWBSCode, protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSCodeFieldBorderBottomRed()).toBe(false);
  });

  it('Test11 - Level 3s across different hierarchy sets can have duplicate description', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(EstimateWBSGlobals.estimateWBSDescription, protractor.Key.TAB);
    await browser.sleep(4000);
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomRed()).toBe(false);
  });

});