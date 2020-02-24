import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateLandingPage } from "../pages/estimate-landing-page.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { DeleteAllEstimatesUtil } from "../utils/delete-all-estimate-helper.util";
import { async } from "q";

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
  });

  beforeEach(async () => {
    await estimateLandingPage.clickEstimateMoreButton(0);
    await estimateLandingPage.clickEstimateMoreDeleteOption(0);
  });

  afterEach(async () => {
    await estimateLandingPage.clickEstimateCancelConfModalDeleteButton();
    await createEstimateUtil.createNewEstimateIfThereIsNotOne();
  });

  it("Test01 - Ok button on the Confirm Delete Estimate should not be enabled upon typing something other than 'delete'", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.specialCharacters);
    expect(await estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(false);
  });

  it("Test02 - Ok button on the Confirm Delete Estimate should not be enabled upon entering a empty string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys("     ");
    expect(await estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(false);
  });

  it("Test03 - Ok button on the Confirm Delete Estimate should only be enabled upon entering 'delete'", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    expect(estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(true);
  });

  it("Test04 - Type delete text input field should be case insensitive", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete.toString().toUpperCase());
    expect(estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(true);
  });

  it("Test05 - Leading and trailing spaces should be trimmed from type delete text input field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.deleteWithLeadingTrailingSpace, protractor.Key.TAB);
    expect(estimateLandingPage.getTypeDeleteTextInputFieldValue()).toBe(jsonCommon.textInput.delete);
  });

  it("Test06 - Clicking the Ok button after typing 'delete' into the type delete text input field should delete the Estimate Table", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await estimateLandingPage.clickEstimateDeleteConfModalDeleteButton();
    expect(await estimateLandingPage.getListOfEstimates()).not.toContain(EstimateCreationGlobals.estimateName);
  });

  it("Test07 - Pressing the enter key after typing 'delete' into the type delete text input field should delete the Estimate Table", async () => {
    await estimateLandingPage.deleteEstimateByPressingEnterKeyAfterTypingInDeleteText();
    expect(await estimateLandingPage.getListOfEstimates()).not.toContain(EstimateCreationGlobals.estimateName);
  });

  it("Test08 - Snackbar should be displayed upon deleting an existing Estimate", async () => {
    expect(await estimateLandingPage.getSnackBarText()).toBe(jsonEstimateItemsData.snackbarText.delete);
  });

  it("Test09 - Clicking Undo from the snackbar should restore the deleted Estimate", async () => {
    await estimateLandingPage.clickUndo();
    expect(await estimateLandingPage.getListOfEstimates()).toContain(EstimateCreationGlobals.estimateName);
  });

});