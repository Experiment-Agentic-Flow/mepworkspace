import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { DeleteAllEstimatesUtil } from "../../estimateLandingPage/utils/delete-all-estimate-helper.util";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";

const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const estimateLandingPage = new EstimateLandingPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Esc button validations", () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
  });

  beforeEach(async () => {
    await estimateLandingPage.clickCreateEstimateButton();
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  })

  it("Test01 - Clicking on Esc button should close the Estimate creation wizard", async () => {
    await estimateCreationPage.clickEscButton();
    expect(await estimateLandingPage.isCreateEstimateButtonDisplayed()).toBe(true);
  });

  it("Test02 - Pressing the Esc key(keybord) should close the Estimate creation Wizard", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ESCAPE);
    expect(await estimateLandingPage.isCreateEstimateButtonDisplayed()).toBe(true);
  });

  it("Test03 - Verify the Esc button text", async () => {
    expect(await estimateCreationPage.getEscButtonText()).toBe(jsonCommon.expectedText.escButtonText);
  });

});
