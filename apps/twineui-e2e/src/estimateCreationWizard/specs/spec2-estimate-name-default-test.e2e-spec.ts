import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllEstimatesUtil } from "../../estimateLandingPage/utils/delete-all-estimate-helper.util";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { async } from "q";

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');

describe ("Estimate name validations", () => {
  beforeAll (async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateLandingPage.clickCreateEstimateButton();
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - By default, Estimate name field should have the cursor focus", async () => {
    expect(await estimateCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - By default, Estimate should have a name", async () => {
    await estimateCreationPage.getEstimateName();
    expect(await EstimateCreationGlobals.estimateName).toContain(jsonEstimateCreationData.expectedText.defaultEstName);
  });

  it("Test03 - By default, the create button should be in the enable state", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test04 - sqft should be the default unit", async () => {
    expect(await estimateCreationPage.getUnitsDropdownValue()).toBe(jsonEstimateCreationData.expectedText.defaultUnit);
  });

});