import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateLandingPage } from "../pages/estimate-landing-page.page";
import { DeleteAllEstimatesUtil } from "../utils/delete-all-estimate-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { EstimateCreationPage } from "../../estimateCreationWizard/pages/estimate-creation.page";
import { browser } from "protractor";

const estimateLandingPage = new EstimateLandingPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const leftNavigationPage = new LeftNavigationPage();
const estimateCreationPage = new EstimateCreationPage();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');

describe("Create Estimate Button Validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking the Create Estimate Button should take the user to the Estimate Creation Wizard", async () => {
    await estimateLandingPage.clickCreateEstimateButton();
    expect(await estimateCreationPage.getWizardTitle()).toBe(jsonEstimateCreationData.expectedText.WizardTitle);
  });

});