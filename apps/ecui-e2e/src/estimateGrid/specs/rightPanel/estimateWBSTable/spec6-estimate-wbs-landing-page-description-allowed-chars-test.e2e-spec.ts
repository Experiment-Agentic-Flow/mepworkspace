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

describe("Estimate WBS description field allowed characters check", () => {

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

  it("Test01 - Leading and trailing spaces should be trimmed from the Estimate WBS description field", async () => {
    await estimateWBSLandingPage.enterEstimateWBSDescription(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateWBSLandingPage.getEstimateWBSDescription()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Estimate WBS description field should accept alphanumeric characters", async () => {
    await estimateWBSLandingPage.clearEstimateWBSDescription(0);
    await estimateWBSLandingPage.enterEstimateWBSDescription(generateUniqueName(20, "alpahanumeric"));
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Estimate WBS description field should accept all the special characters", async () => {
    await estimateWBSLandingPage.clearEstimateWBSDescription(0);
    await estimateWBSLandingPage.enterEstimateWBSDescription(jsonCommon.textInput.specialCharacters);
    expect(await estimateWBSLandingPage.isEstimateWBSDescriptionFieldBorderBottomBlue()).toBe(true);
  });

});
