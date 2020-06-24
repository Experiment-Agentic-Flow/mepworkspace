import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Verify the default set of columns loaded for a twine view", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
  });

  afterAll(async () => {
    await estimateGridPage.zoomIn();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be able to select All Details from the available views dropdown", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.twineViews[0]);
  });

  it("Test02 - Make sure that the appropriate columns are displayed when the user is in All Details view", async () => {
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(jsonEstimateGridData.defaultColumns.allDetailsView);
  });

  it("Test03 - The user should be able to select Labor from the available views dropdown", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.twineViews[1]);
  });

  it("Test04 - Make sure that the appropriate columns are displayed when the user is in Labor view", async () => {
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(jsonEstimateGridData.defaultColumns.laborView);
  });

  it("Test05 - The user should be able to select Materials from the available views dropdown", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[2]);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.twineViews[2]);
  });

  it("Test06 - Make sure that the appropriate columns are displayed when the user is in Materials view", async () => {
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(jsonEstimateGridData.defaultColumns.materialsView);
  });

  it("Test07 - The user should be able to select Equipment from the available views dropdown", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[3]);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.twineViews[3]);
  });

  it("Test08 - Make sure that the appropriate columns are displayed when the user is in Equipment view", async () => {
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(jsonEstimateGridData.defaultColumns.equipmentView);
  });

  it("Test09 - The user should be able to select Subcontractor from the available views dropdown", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[4]);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.twineViews[4]);
  });

  it("Test10 - Make sure that the appropriate columns are displayed when the user is in Subcontractor view", async () => {
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(jsonEstimateGridData.defaultColumns.subcontractorView);
  });

  it("Test11 - The user should be able to select Incomplete Takeoff from the available views dropdown", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[5]);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.twineViews[5]);
  });

  it("Test12 - Make sure that the appropriate columns are displayed when the user is in Incomplete Takeoff view", async () => {
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(jsonEstimateGridData.defaultColumns.incompleteTakeoff);
  });

  it("Test13 - The user should be able to select Unit Prices from the available views dropdown", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[6]);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.twineViews[6]);
  });

  it("Test14 - Make sure that the appropriate columns are displayed when the user is in Unit Prices view", async () => {
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(jsonEstimateGridData.defaultColumns.unitPrices);
  });
});