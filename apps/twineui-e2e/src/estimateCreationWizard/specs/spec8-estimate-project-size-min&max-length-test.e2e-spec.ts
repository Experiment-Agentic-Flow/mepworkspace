import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllEstimatesUtil } from "../../estimateLandingPage/utils/delete-all-estimate-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { async } from "q";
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
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that Estimate project size field has no min length restrictions", async () => {
    await browser.sleep(1000);
    await estimateCreationPage.enterProjectSize(generateUniqueName(1, "numeric"));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - Estimate project size field has to accept upto 18 digits", async () => {
    await estimateCreationPage.enterProjectSize(generateUniqueName(18, "numeric"));
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomBlue()).toBe(true);
  })

  it("Test03 - Estimate project size field must be no more than 18 digits", async () => {
    await estimateCreationPage.enterProjectSize(generateUniqueName(30, "numeric"));
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error sting", async () => {
    expect(await estimateCreationPage.getProjectSizeErrorString()).toBe(jsonEstimateCreationData.errorString.maxLengthProjectSize);
  });

  it("Test05 - Create button should be in the disabled state", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test06 - Keystroke should be stopped upon reaching the max length plus one", async () => {
    expect(await estimateCreationPage.doesKeystrokeStopsOnReachingMaxLengthPlusOneProjectSize()).toBe(true);
  });

  it("Test07 - On clearing the 19th digit max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test08 - Create button should be in the enabled state", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});