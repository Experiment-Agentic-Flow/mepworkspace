import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteEstimatesUtil } from "../../estimateLandingPage/utils/delete-estimate-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { async } from "q";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Project size allowed characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateLandingPage.clickCreateEstimateButton();
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Leading and trailing spaces should be trimmed from the project size field", async () => {
    await estimateCreationPage.editProjectSize(jsonCommon.textInput.leadingTrailingSpaceNumeric);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateCreationPage.getProjectSize()).toEqual(Number.parseInt(jsonCommon.expectedText.leadingTrailingSpaceNumeric, 10));
  });

  it("Test02 - Estimate project size field should accept numeric values", async () => {
    await estimateCreationPage.editProjectSize(Number(generateUniqueName(18, "numeric")));
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Estimate project size field should not accept alphabets", async () => {
    await estimateCreationPage.clearProjectSize();
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4));
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the unsupported characters error string", async () => {
    expect(await estimateCreationPage.getProjectSizeErrorString()).toBe(jsonCommon.errorString.numericInputField);
  });

  it("Test05 - Estimate project size field should not accept special characters except period symbol", async () => {
    await estimateCreationPage.clearProjectSize();
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.specialCharacters);
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomRed()).toBe(true);
  });

  it("Test06 - Verify the unsupported characters error string", async () => {
    expect(await estimateCreationPage.getProjectSizeErrorString()).toBe(jsonCommon.errorString.numericInputField);
  });

  it("Test07 - Create button should be in the disabled state", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test08 - Ensure that the create button is enabled once the user rectifies the unspported characters error", async () => {
    await estimateCreationPage.clearProjectSize();
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test09 - Make sure that the project size field accepts decimal value", async () => {
    await estimateCreationPage.editProjectSize(Number(jsonCommon.textInput.decimalValue));
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomBlue()).toBe(true);
  });

});