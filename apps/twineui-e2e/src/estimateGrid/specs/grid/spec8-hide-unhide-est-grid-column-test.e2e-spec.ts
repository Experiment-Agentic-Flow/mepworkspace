import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { browser } from "protractor";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Hide & UnHide a Column header in Est Grid", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.addSampleCostLibraryItemsToEstimateGrid(1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - In the TakeOff view, user should be able to view hide column option under the context menu upon right clicking on the column header", async () => {
    await estimateGridPage.rightClickOnTakeoffQuantityColumnHeader();
    const options: string[] = await estimateGridPage.getContextMenuOptions();
    expect(await options[2]).toBe(jsonEstimateGridData.contextMenu.takeoffView[2]);
  });

  it("Test02 - In the TakeOff view, user should be able to hide a column upon clicking on the Hide Column option from the context menu", async () => {
    await estimateGridPage.clickContextMenuOption(2);
    expect(await estimateGridPage.isTakeOffQuantityColumnHeaderDisplayed()).toBe(false);
  });

  it("Test03 - In the TakeOff view, verify that a vertical blue bar (cue) is displayed in the column header to indicate that a column is hidden", async () => {
    expect(await estimateGridPage.isVerticalCueDisplayed(1)).toBe(true);
  });

  it("Test04 - In the TakeOff view, user should be able to unhide a column by clicking on the control in the column header divider", async () => {
    await estimateGridPage.clickVerticalCueInTheColumnHeader(1);
    expect(await estimateGridPage.isTakeOffQuantityColumnHeaderDisplayed()).toBe(true);
  });

  it("Test05 - In All Details view, user should be able to view hide column option under the context menu upon right clicking on the column header", async () => {
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.selectAnyOfTheSystemViewsFromAvailableViewsComboboxList(1);
    await estimateGridPage.rightClickOnTakeoffQuantityColumnHeader();
    const options: string[] = await estimateGridPage.getContextMenuOptions();
    expect(await options[2]).toBe(jsonEstimateGridData.contextMenu.otherViews[2]);
  });

  it("Test06 - In All Details view, user should be able to hide a column upon clicking on the Hide Column option from the context menu", async () => {
    await estimateGridPage.clickContextMenuOption(2);
    expect(await estimateGridPage.isTakeOffQuantityColumnHeaderDisplayed()).toBe(false);
  });

  it("Test07 - In All Details view, verify that a vertical blue bar (cue) is displayed in the column header to indicate that a column is hidden", async () => {
    expect(await estimateGridPage.isVerticalCueDisplayed(0)).toBe(true);
  });

  it("Test08 - In All Details view, user should be able to unhide a column by clicking on the control in the column header divider", async () => {
    await estimateGridPage.clickVerticalCueInTheColumnHeader(0);
    expect(await estimateGridPage.isTakeOffQuantityColumnHeaderDisplayed()).toBe(true);
  });

});