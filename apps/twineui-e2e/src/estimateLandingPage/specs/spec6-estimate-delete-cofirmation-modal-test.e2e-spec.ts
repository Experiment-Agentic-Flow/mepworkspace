import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateLandingPage } from "../pages/estimate-landing-page.page";
import { DeleteAllEstimatesUtil } from "../utils/delete-all-estimate-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
const jsonEstimateItemsData = require('../testData/data.json');
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { browser } from "protractor";
import { EstimateGridPage } from "../../estimateGrid/pages/estimate-grid.page";

const estimateLandingPage = new EstimateLandingPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();

describe("Estimate Confirm Delete modal validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await leftNavigationPage.selectEstimatesFromLeftNav();
  });

  afterAll(async () => {
    await estimateLandingPage.clickEstimateCancelConfModalDeleteButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking the more-delete option should display the confirmation modal", async () => {
    await browser.sleep(2000);
    await estimateLandingPage.clickEstimateMoreButton(0);
    await estimateLandingPage.clickEstimateMoreDeleteOption(0);
    expect(await estimateLandingPage.isEstimateDeleteConfModalDisplayed()).toBe(true);
  });

  it("Test02 - Verify the title of Confirm Delete Estimate dialog box", async () => {
    expect(await estimateLandingPage.getConfirmDeleteESTModalTitle()).toBe(jsonEstimateItemsData.confirmDeleteCL.title);
  });

  it("Test03 - Verify the description of Confirm Delete Estimate dialog box", async () => {
    expect(await estimateLandingPage.getConfirmDeleteESTDialogDescription()).toBe(jsonEstimateItemsData.confirmDeleteCL.description1 + EstimateCreationGlobals.estimateName + jsonEstimateItemsData.confirmDeleteCL.description2 );
  });

  it("Test04 - Verify the type delete text input label on the Confirm Delete Estimate dialog box", async () => {
    expect(await estimateLandingPage.getTypeDeleteTextInputLabel()).toBe(jsonEstimateItemsData.confirmDeleteCL.typeDeleteLabel);
  });

  it("Test05 - The default cursor focus should be in the type delete text input field", async () => {
    expect(await estimateLandingPage.isTypeDeleteTextInputBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Ok button on the Confirm Delete Estimate dialog box should be in the disabled state by default", async () => {
    expect(await estimateLandingPage.isOkButtonOnTheConfirmDeleteESTModalEnabled()).toBe(false);
  });

});