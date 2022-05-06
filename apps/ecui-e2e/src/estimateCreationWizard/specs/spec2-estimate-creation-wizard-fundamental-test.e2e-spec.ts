import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteEstimatesUtil } from "../../estimateLandingPage/utils/delete-estimate-helper.util";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');

describe ("Estimate creation wizard fundamental checks", () => {
  beforeAll (async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateLandingPage.clickCreateEstimateButton();
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - By default, Estimate name field should have the cursor focus", async () => {
    expect(await estimateCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - By default, Estimate should have a name", async () => {
    await estimateCreationPage.getEstimateName();
    expect(EstimateCreationGlobals.estimateName).toContain(jsonEstimateCreationData.expectedText.defaultEstName);
  });

  it("Test03 - By default, the create button should be in the enabled state", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test04 - sqft should be the default unit", async () => {
    await estimateCreationPage.getUnitsDropdownValue();
    expect(EstimateCreationGlobals.unit).toBe(jsonEstimateCreationData.expectedText.defaultUnit);
  });

});