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

describe("Blank Estimate name validations", () => {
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

  it("Test01 - Upon clearing the Estimate name no error message should be displayed", async () => {
    await estimateCreationPage.clearEstimateName();
    expect(await estimateCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - The user should not be allowed to tab out from the Estimate name field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the required field error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test04 - Create button should be in the disabled state when there is a required field error in the name field", async () => {
    await browser.sleep(1000);
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - The user should be allowed to access other components in the page when there is an error in the estimate name field", async () => {
    const numericInput = await generateUniqueName(4, "numeric");
    await estimateCreationPage.enterProjectSize(numericInput)
    expect(await estimateCreationPage.getProjectSize()).toBe(numericInput);
  });

  it("Test06 - Make sure that the required field error is still retained with the Estimate name field", async () => {
    expect(await estimateCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  })

  it("Test07 - Create button should be in disabled state", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(false);
  });

})