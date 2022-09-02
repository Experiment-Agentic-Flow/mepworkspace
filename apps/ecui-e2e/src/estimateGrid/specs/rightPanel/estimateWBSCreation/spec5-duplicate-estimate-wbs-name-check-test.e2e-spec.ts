import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { CreateEstimateWBSUtil } from "../../../utils/create-estimate-wbs-helper.util";
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { EstimateWBSLandingPage } from "../../../pages/estimate-wbs-landing.page";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { browser } from "protractor";
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { SLTGlobals } from "../../../../globals/system-level-table-global";
import { protractor } from "protractor/built/ptor";
import { SystemLevelTablePage } from "../../../../systemLevelTable/pages/system-level-table.page";
import { EstimateWBSCreationPage } from "../../../pages/estimate-wbs-creation.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonWBSCreationData = require('../../../../wbsCreationWizard/testData/data.json');

describe("Duplicate estimate WBS name check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.getTheNameOfAnyExistingWBSTable();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS();
    await estimateWBSLandingPage.clickEstimateWBSBreadcrumb();
    await estimateWbsCreationPage.clickEstimateWBSCreateNewButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates(); 
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the duplicate estimate WBS name error message is not displayed until the user tabs out of the estimate WBS name text input field', async () => {
    await estimateWbsCreationPage.editEstimateWBSName(EstimateWBSGlobals.estimateWBSName);
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Duplicate check has to be made as soon as the user tabs out of the estimate wbs name text input field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Estimate WBS name cannot be the same as existing system WBS name", async () => {
    await estimateWbsCreationPage.editEstimateWBSName(SLTGlobals.existingWBSTableName);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test04 - Verify the duplicate error string displayed under estimate wbs name text input field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateWbsCreationPage.getEstimateWBSNameErrorString()).toBe(jsonWBSCreationData.errorString.duplicateWBSName);
  });

  it('Test05 - Create button should be in the disabled state when there is a duplicate error under the estimate wbs name text input field', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test06 - Estimate wbs name text input field should be case insensitive', async () => {
    await estimateWbsCreationPage.editEstimateWBSName(EstimateWBSGlobals.estimateWBSName.toLocaleLowerCase());
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test07 - Duplicate error message should disappear once the user rectifies the error', async () => {
    await estimateWbsCreationPage.editEstimateWBSName();
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test08 - Ensure that the create button is enabled once the user rectifies the duplicate error', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});