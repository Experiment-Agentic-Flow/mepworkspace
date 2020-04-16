import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateLandingPage } from "../pages/estimate-landing-page.page";
import { DeleteAllEstimatesUtil } from "../utils/delete-all-estimate-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { UserProfilePage } from "../../userProfile/pages/user-profile.page";
import { UserProfileGlobals } from "../../globals/user-profile-global";
import { NavigateToAnEstimateUtil } from "../utils/navigation-helper.util";

const jsonEstimatesLandingPageData = require('../testData/data.json');

const estimateLandingPage = new EstimateLandingPage();
const userProfilePage = new UserProfilePage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();

describe("Newly created Estimate Validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await leftNavigationPage.selectEstimatesFromLeftNav();
  });

  beforeEach(async () => {

  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Owner of the estimate should be the one who created the Estimate", async () => {
    await userProfilePage.getUserName();
    expect(await estimateLandingPage.getTheOwnerNameOfNewlyCreatedEstimate()).toBe(UserProfileGlobals.userName);
  });

  it("Test02 - Verify the more menu content of an estimate", async () => {
    expect(await estimateLandingPage.getMoreMenuOptions(0)).toEqual(jsonEstimatesLandingPageData.moreMenu.delete);
  }); 

  it("Test03 - Clicking on an estimate should take the user to respective estimate grid", async () => {
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    // expect(await itemsPage.getBreadCrumbCLNameText()).toBe(CLCreationGlobals.costLibraryName);
  });

});