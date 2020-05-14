import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateLandingPage } from "../pages/estimate-landing-page.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { browser, protractor } from "protractor";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { DeleteAllEstimatesUtil } from "../utils/delete-all-estimate-helper.util";

const jsonCommon = require('../../common/testData/data.json');
const jsonEstimateItemsData = require('../testData/data.json');

const estimateLandingPage = new EstimateLandingPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();

describe("Estimate Confirm Delete modal Button validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateLandingPage.clickEstimateMoreButton(0);
    await estimateLandingPage.clickEstimateMoreDeleteOption(0);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
  });

  it("Test01 - Clicking Undo from the snackbar should restore the deleted Estimate", async () => {
    await estimateLandingPage.clickUndo();
    expect(await estimateLandingPage.getListOfEstimates()).toContain(EstimateCreationGlobals.estimateName);
  });

  it("Test02 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    expect(await estimateLandingPage.getListOfEstimates()).toContain(EstimateCreationGlobals.estimateName);
  });

});