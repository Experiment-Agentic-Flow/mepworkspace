import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { EstimateCreationGlobals } from "../../../../globals/estimate-creation-global";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { async } from "q";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { EstimateInfoPage } from"../../../pages/estimate-info.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateInfoPage = new EstimateInfoPage();

describe ("Estimate name default validations", () => {
  beforeAll (async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateInfoIconFromRightPanel();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - By default, Estimate name field should have the cursor focus", async () => {
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - By default, Estimate should have a name that was given during the estimate creation process", async () => {
    expect(await estimateInfoPage.getEstimateName()).toBe(EstimateCreationGlobals.estimateName);
  });

});