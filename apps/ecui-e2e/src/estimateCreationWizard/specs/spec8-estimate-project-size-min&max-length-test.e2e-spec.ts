import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteEstimatesUtil } from "../../estimateLandingPage/utils/delete-estimate-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { async } from "q";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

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
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that Estimate project size field has no min length restrictions", async () => {
    await browser.sleep(1000);
    await estimateCreationPage.editProjectSize(Number(generateUniqueName(1, "numeric")));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - Estimate project size field has to accept upto 18 digits", async () => {
    await estimateCreationPage.editProjectSize(Number(generateUniqueName(18, "numeric")));
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomBlue()).toBe(true);
  })

  it("Test03 - Estimate project size field must be no more than 18 digits", async () => {
    await estimateCreationPage.editProjectSize(Number(generateUniqueName(20, "numeric")));
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error sting", async () => {
    expect(await estimateCreationPage.getProjectSizeErrorString()).toBe(jsonEstimateCreationData.errorString.maxLengthProjectSize);
  });

  it("Test05 - Create button should be in the disabled state", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test06 - On clearing the 19th digit max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateCreationPage.isProjectSizeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test08 - Create button should be in the enabled state", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});