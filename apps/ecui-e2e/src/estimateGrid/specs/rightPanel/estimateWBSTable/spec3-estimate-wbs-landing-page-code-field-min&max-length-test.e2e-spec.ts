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

//const jsonWBSItemsData = require('../../../../wbsTable/testData/data.json');
const jsonCommon = require('../../../../common/testData/data.json');

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

describe("Min & Max length validations for code", () => {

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

  it("Test01 - Estimate WBS code field has to accept upto 30 characters", async () => {
    await estimateWBSLandingPage.enterEstimateWBSCode(generateUniqueName(30));
    await expect(await estimateWBSLandingPage.isEstimateWBSCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Estimate WBS code field must be no more than 30 characters long", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1));
    expect(await estimateWBSLandingPage.isEstimateWBSCodeFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string displayed under the code field", async () => {
    expect(await estimateWBSLandingPage.getEstimateWBSCodeErrorString()).toBe(jsonCommon.errorString.maxLength30char);
  });

  it("Test04 - Add level button should be in the disabled state when there is a max length error in the estimate WBS code field", async () => {
    expect(await estimateWBSLandingPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test05 - On clearing the 31st character in the code field, max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(estimateWBSLandingPage.isEstimateWBSCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Ensure that the add level button is enabled once the user rectifies the max length error", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB , protractor.Key.TAB);
    await browser.sleep(6000);
    expect(await estimateWBSLandingPage.isAddLevelButtonEnabled()).toBe(true);
  });

});