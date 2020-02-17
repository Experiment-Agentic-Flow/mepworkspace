import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateLandingPage } from "../pages/estimate-landing-page.page";
import { DeleteAllEstimatesUtil } from "../utils/delete-all-estimate-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { browser } from "protractor";
import { NavigateToEstimateUtil } from "../utils/navigation-helper.util";

const estimateLandingPage = new EstimateLandingPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToEstimateUtil = new NavigateToEstimateUtil();

describe("Estimate - Order of creation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createMultipleEstimates();
  });

  beforeEach(async () => {

  });

  afterAll(async () => {
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Newly created estimate should top the list", async () => {
    expect(await estimateLandingPage.getListOfEstimates()).toEqual(EstimateCreationGlobals.newlyCreatedEstimatesList.reverse());
  });

});