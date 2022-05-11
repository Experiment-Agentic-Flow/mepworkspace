import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateLandingPage } from "../pages/estimate-landing-page.page";
import { DeleteEstimatesUtil } from "../utils/delete-estimate-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";

const estimateLandingPage = new EstimateLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();

describe("Estimate - Order of creation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createMultipleEstimates();
  });

  beforeEach(async () => {

  });

  afterAll(async () => {
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Newly created estimate should top the list", async () => {
    expect(await estimateLandingPage.getListOfEstimates()).toEqual(EstimateCreationGlobals.newlyCreatedEstimatesList.reverse());
  });

});