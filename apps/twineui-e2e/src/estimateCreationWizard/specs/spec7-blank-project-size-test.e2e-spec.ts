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

describe("Blank project size validations", () => {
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

  it("Test01 - Project Size should be empty by default", async () => {
    await browser.sleep(1000);
    expect(await estimateCreationPage.getProjectSize()).toBe("");
  });

  it("Test02 - Upon clearing the Project Size no error message should be displayed", async () => {
    estimateCreationPage.enterProjectSize(generateUniqueName(4, "numeric"));
    estimateCreationPage.clearProjectSize();
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test03 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test04 - The user should be allowed to tab out from the Project Size field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});