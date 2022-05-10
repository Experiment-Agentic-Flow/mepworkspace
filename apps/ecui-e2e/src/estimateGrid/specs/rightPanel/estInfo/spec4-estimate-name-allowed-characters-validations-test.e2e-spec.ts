import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { async } from "q";
import { browser, protractor } from "protractor";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { EstimateInfoPage } from"../../../pages/estimate-info.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateInfoPage = new EstimateInfoPage();

const jsonCommon = require('../../../../common/testData/data.json');

describe("Allowed characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateInfoIconFromRightPanel();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Leading and trailing spaces should be trimmed from the Estimate name field upon tabbing away from it", async () => {
    await estimateInfoPage.editEstimateName(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateInfoPage.getEstimateName()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Estimate name field should accept alphanumeric characters", async () => {
    await estimateInfoPage.editEstimateName(jsonCommon.textInput.inputAlphanumeric);
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Estimate name field should accept all the special characters", async () => {
    await estimateInfoPage.editEstimateName(jsonCommon.textInput.specialCharacters);
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomBlue()).toBe(true);
  });

});