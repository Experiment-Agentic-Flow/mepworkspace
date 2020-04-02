import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { EstimateGridGlobals } from "../../../.././../../apps/twineui-e2e/src/globals/estimate-grid-globals";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Available views dropdown validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Takeoff view should be the default view", async () => {
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.systemViews[0]);
  });

  it("Test02 - Clicking the available views combobox shows up the available views list", async () => { 
    await estimateGridPage.clickAvailableViewsCombobox();
    expect(await estimateGridPage.isAvailableViewsDropdownListDisplayed()).toBe(true);
  });

  it("Test03 - Verify the total no.of views displayed besides the Available Views upon clicking on the System Views dropdown", async () => {
    expect(await estimateGridPage.getAvailableViewsCount()).toEqual(2);
  });

  it("Test04 - Verify the presence of System Views section on the Available Views combobox list", async () => {
    expect(await estimateGridPage.isSystemViewsSectionDisplayedOnTheAvailableViewsList()).toBe(true);
  });

  it("Test05 - Verify the list of views available under system views section", async () => {
    expect(await estimateGridPage.getListOfSystemViewsOptions()).toEqual(jsonEstimateGridData.availableViews.systemViews);
  });

  it("Test06 - Make sure that the number of views available under the System Views section should match the Available Views header count", async () => {
    await estimateGridPage.getListOfSystemViewsOptions();
    expect(await estimateGridPage.getAvailableViewsCount()).toEqual(EstimateGridGlobals.availableSystemViews.length);
  });

});