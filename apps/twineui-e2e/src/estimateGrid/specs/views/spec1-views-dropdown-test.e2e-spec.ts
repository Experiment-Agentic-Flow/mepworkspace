import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { EstimateGridGlobals } from "../../../globals/estimate-grid-globals";
import { browser, element, by } from "protractor";
import { pageScrollBottom } from "../../../common/utils/page-scroll-helper.util";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Views Dropdown", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Takeoff view should be the default view", async () => {
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.twineViews[0]);
  });

  it("Test02 - Make sure that the appropriate columns are displayed when the user is in default view", async () => {
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(jsonEstimateGridData.defaultColumns.takeoffView)
  });

  it("Test03 - Clicking the available views combobox shows up the available views list", async () => {
    await estimateGridPage.zoomIn();
    await estimateGridPage.clickAvailableViewsCombobox();
    expect(await estimateGridPage.isAvailableViewsDropdownListDisplayed()).toBe(true);
  });

  it("Test04 - Verify the twine views section header", async () => {
    expect(await estimateGridPage.getTwineViewsSectionHeaderText()).toBe(jsonEstimateGridData.availableViews.twineViewsSectionHeader);
  });

  it("Test05 - By default, twine views section should be in the collapsed state", async () => {
    expect(await estimateGridPage.isTwineViewsCollapsed()).toBe(true);
  });

  it("Test06 - The user should be able to drop the twine views down by clicking the expand/collapse icon", async () => {
    await estimateGridPage.expandTwineViews();
    expect(await estimateGridPage.isTwineViewsExpanded()).toBe(true);
  });

  it("Test07 - Once the twine views list is dropped down, the user should be able to see the list of available twine views", async () => {
    expect(await estimateGridPage.isListOfTwineViewsDisplayed()).toBe(true);
  });

  it("Test08 - Verify the views available under twine views", async () => {
    expect(await estimateGridPage.getListOfViewsUnderTwineViews()).toEqual(jsonEstimateGridData.availableViews.twineViews);
  });

  it("Test09 - Make sure that the total views header count displayed matches the actual no of views available", async () => {
    expect(await estimateGridPage.getAvailableViewsCount()).toEqual(EstimateGridGlobals.availableTwineViews.length);
  });

  it("Test10 - The user should be able to collapse the twine views by clicking the expand/collapse icon", async () => {
    await estimateGridPage.collapseTwineViews();
    expect(await estimateGridPage.isTwineViewsCollapsed()).toBe(true);
  });

});