import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllEstimatesUtil } from "../../estimateLandingPage/utils/delete-all-estimate-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { async } from "q";
import { browser, protractor } from "protractor";

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();


const jsonCommon = require('../../common/testData/data.json');

describe("Allowed characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateLandingPage.clickCreateEstimateButton();
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Leading and trailling spaces should be trimmed from the Estimate name field", async () => {
    await estimateCreationPage.enterEstimateName(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateCreationPage.getEstimateName()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Estimate name should accept alphanumeric characters", async () => {
    await estimateCreationPage.enterEstimateName(jsonCommon.textInput.inputAlphanumeric);
    expect(await estimateCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Estimate name field should accept all the special characters", async () => {
    await estimateCreationPage.enterEstimateName(jsonCommon.textInput.specialCharacters);
    expect(await estimateCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

});