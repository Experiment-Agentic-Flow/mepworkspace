import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util"; 
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { EstimateWBSLandingPage } from "../../../pages/estimate-wbs-landing.page";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { CreateEstimateWBSUtil } from "../../../utils/create-estimate-wbs-helper.util";
import { async } from "q";

const jsonCommon = require('../../../../common/testData/data.json');

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

describe("Est WBS description field min and max length validations", () => {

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

  it("Test01 - Make sure that Estimate WBS description field has no min length restrictions", async () => {
    await browser.sleep(3000);
    await estimateWBSLandingPage.enterEstimateWBSDescription(generateUniqueName(1));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - Estimate WBS description field has to accept upto 200 characters", async () => {
    await estimateWBSLandingPage.clearEstimateWBSDescription(0);
    await estimateWBSLandingPage.enterEstimateWBSDescription(generateUniqueName(200));
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Estimate WBS description field must be no more than 200 characters long", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1));
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error string displayed under the description field", async () => {
    expect(await estimateWBSLandingPage.getEstimateWBSDescriptionErrorString()).toBe(jsonCommon.errorString.maxLength200char);
  });

  it("Test05 - Add level button should be in the disabled state when there is a max length error in the Estimate WBS description field", async () => {
    expect(await estimateWBSLandingPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test06 - On clearing the 201st character max length error message displayed under the description field has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomBlue()).toBe(true);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  });

  it("Test07 - Ensure that the add level button is enabled once the user rectifies the max length error", async () => {
    expect(await estimateWBSLandingPage.isAddLevelButtonEnabled()).toBe(true);
  });

});