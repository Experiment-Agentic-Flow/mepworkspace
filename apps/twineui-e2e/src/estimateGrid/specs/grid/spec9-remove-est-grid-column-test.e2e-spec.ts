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


describe("Remove Column header in Est Grid", () => {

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

  it("Test01 - In the TakeOff view, user should be able to view remove column option under the context menu upon right clicking on the column header", async () => {
    await estimateGridPage.rightClickOnTakeoffQuantityColumnHeader();
    const options: string[] = await estimateGridPage.getContextMenuOptions();
    expect(await options[3]).toBe(jsonEstimateGridData.contextMenu.takeoffView[3]);
  });

  it("Test02 - In the TakeOff view, user should be able to remove a column by clicking on the remove column option", async () => {
    await estimateGridPage.clickContextMenuOption(3);
    expect(await estimateGridPage.getEstimateGridColumnHeaders()).not.toContain(jsonEstimateGridData.columnHeaders.takeoffQuantity);
  });

  it("Test03 - In All Details view, user should be able to view remove column option under the context menu upon right clicking on the column header", async () => {
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.selectAnyOfTheSystemViewsFromAvailableViewsComboboxList(1);
    await estimateGridPage.rightClickOnUnitColumnHeader();
    const options: string[] = await estimateGridPage.getContextMenuOptions();
    expect(await options[3]).toBe(jsonEstimateGridData.contextMenu.takeoffView[3]);
  });

  it("Test04 - In All Details view, user should be able to remove a column by clicking on the remove column option", async () => {
    await estimateGridPage.clickContextMenuOption(3);
    expect(await estimateGridPage.getEstimateGridColumnHeaders()).not.toContain(jsonEstimateGridData.columnHeaders.unit);
  });

});