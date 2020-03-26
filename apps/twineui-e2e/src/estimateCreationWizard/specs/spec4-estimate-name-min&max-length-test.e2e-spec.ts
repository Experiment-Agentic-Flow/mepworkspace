import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllEstimatesUtil } from "../../estimateLandingPage/utils/delete-all-estimate-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Min & Max length validations", () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateLandingPage.clickCreateEstimateButton();
    await browser.sleep(2000);
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that Estimate name field has no min length restrictions", async () => {
    // await estimateCreationPage.enterEstimateName(jsonCommon.textInput.singleChar);
    await estimateCreationPage.enterEstimateName(generateUniqueName(1));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB); 
    expect(await estimateCreationPage.isNameFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - Estimate name field has to accept upto 256 characters", async () => {
    // await estimateCreationPage.enterEstimateName(jsonCommon.textInput.input256Characters);
    await estimateCreationPage.enterEstimateName(generateUniqueName(256));
    expect(await estimateCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  })

  it("Test03 - Estimate name field must be no more than 256 characters", async () => {
    // await estimateCreationPage.enterEstimateName(jsonCommon.textInput.input300Characters);
    await estimateCreationPage.enterEstimateName(generateUniqueName(300));
    expect(await estimateCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error string", async () => {
    expect(await estimateCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.maxLength256char);
  });

  it("Test05 - Create button should be in the disabled state", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test06 - Keystroke should be stopped upon reaching the max length plus one", async () => {
    expect(await estimateCreationPage.doesKeystrokeStopsOnReachingMaxLengthPlusOneName()).toBe(true);
  });

  it("Test07 - On clearing the 257th character max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test08 - Create button should be in the enabled state", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});