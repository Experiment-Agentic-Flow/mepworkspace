import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util"; 
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { EstimateWBSLandingPage } from "../../../pages/estimate-wbs-landing.page";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { browser, protractor } from "protractor";
import { CreateEstimateWBSUtil } from "../../../utils/create-estimate-wbs-helper.util";
import { async } from "q";

const jsonWBSItemsData = require('../../../../wbsTable/testData/data.json');

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

describe("Blank code field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be allowed to tab out of the code field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSCodeFieldBorderBottomWhite()).toBe(true);
  });

  it("Test02 - The user should not be allowed to tab out from the estimate WBS description field by leaving both WBS code and description fields blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the required field error string displayed under the description field", async () => {
    expect(await estimateWBSLandingPage.getEstimateWBSDescriptionErrorString()).toBe(jsonWBSItemsData.errorString.requiredField);
  });

  it("Test04 - Add level 1 button should be in the disabled state when there is an error in either the estimate WBS code or description field @smoke", async () => {
    expect(await estimateWBSLandingPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test05 - Add level 2 button should be in the disabled state when there is an error in either the estimate WBS code or description field @smoke", async () => {
    expect(await estimateWBSLandingPage.isAddChildLevelButtonEnabled(0)).toBe(false);
  });

  it("Test06 - The user should be allowed to access other components in the page when there is an error in either the estimate WBS code or description field", async () => {
    await estimateWBSLandingPage.clickGearIcon();
    expect(await estimateWBSLandingPage.isGearPanelDisplayed()).toBe(true);
  });

  it("Test07 - Make sure that the required field error is still retained with the estimate WBS description field", async () => {
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test08 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomRed()).toBe(false);
  });

});