import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { EstimateLandingPage } from "../pages/estimate-landing-page.page";
import { DeleteAllEstimatesUtil } from "../utils/delete-all-estimate-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";

const estimateLandingPage = new EstimateLandingPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const leftNavigationPage = new LeftNavigationPage();

describe("Delete all the existing estimates", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be able to delete all the existing estimates", async () => {
    await browser.sleep(2000);
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    expect(await estimateLandingPage.getEstimatesCount()).toBe(0);
  });

});