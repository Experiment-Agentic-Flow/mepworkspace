import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllEstimatesUtil } from "../../estimateLandingPage/utils/delete-all-estimate-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { async } from "q";
import { browser, protractor } from "protractor";
import { CreateEstimateUtil } from "../utils/create-estimate-helper.util";

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const createEstimateUtil = new CreateEstimateUtil();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Estimate name duplicate check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimateIfThereIsNotOne();
    await estimateLandingPage.clickCreateEstimateButton();
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the duplicate Estimate name error message is not displayed until the user tabs out of the name field", async () => {
    await estimateCreationPage.enterEstimateName(EstimateCreationGlobals.estimateName);
    expect(await estimateCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the estimate name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateCreationPage.getNameErrorString()).toBe(jsonEstimateCreationData.errorString.duplicateEstimateName);
  });

  it("Test04 - Create button should be in the disabled state", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - Estimate name should be case insensitive", async () => {
    await estimateCreationPage.enterEstimateName(EstimateCreationGlobals.estimateName.toLocaleLowerCase());
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test06 - Duplicate error message should disappear once the user rectifies the error", async () => {
    await estimateCreationPage.enterEstimateName();
    expect(await estimateCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Ensure that the create button is enabled once the user rectifies the duplicate error", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});