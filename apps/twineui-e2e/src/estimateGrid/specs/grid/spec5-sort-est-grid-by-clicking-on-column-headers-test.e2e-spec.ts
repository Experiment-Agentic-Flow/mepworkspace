import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { EstimateGridGlobals } from "../../../.././../../apps/twineui-e2e/src/globals/estimate-grid-globals";
import { SortTableGlobals } from "../../../../../../apps/twineui-e2e/src/globals/sort-table-global";
import { browser } from "protractor";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe("Sort estimate grid by clicking on column headers", () => {
  
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.addSampleCostLibraryItemsToEstimateGrid(1);
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.selectAnyOfTheSystemViewsFromAvailableViewsComboboxList(1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be able to sort the estimate grid rows in ascending order based on the item description by clicking on the respective row header", async () => {
    await estimateGridPage.clickItemDescriptionColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnItemDescription();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test02 - User should be able to sort the estimate grid rows in descending order based on the item description by clicking again on the respective row header", async () => {
    await estimateGridPage.clickItemDescriptionColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnItemDescription("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test03 - User should be able to sort the estimate grid rows in ascending order based on the takeoff quantity by clicking on the respective row header", async () => {
    await estimateGridPage.clickTakeoffQuantityColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnTakeoffQuantity();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test04 - User should be able to sort the estimate grid rows in descending order based on the takeoff quantity by clicking again on the respective row header", async () => {
    await estimateGridPage.clickTakeoffQuantityColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnTakeoffQuantity("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test05 - User should be able to sort the estimate grid rows in ascending order based on the unit by clicking on the respective row header", async () => {
    await estimateGridPage.clickUnitColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnUnit();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test06 - User should be able to sort the estimate grid rows in descending order based on the unit by clicking again on the respective row header", async () => {
    await estimateGridPage.clickUnitColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnUnit("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test07 - User should be able to sort the estimate grid rows in ascending order based on the labor hours by clicking on the respective row header", async () => {
    await estimateGridPage.clickLaborHoursColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnLaborHours();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test08 - User should be able to sort the estimate grid rows in descending order based on the labor hours by clicking again on the respective row header", async () => {
    await estimateGridPage.clickLaborHoursColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnLaborHours("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test09 - User should be able to sort the estimate grid rows in ascending order based on the labor total by clicking on the respective row header", async () => {
    await estimateGridPage.clickLaborTotalColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnLaborTotal();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test10 - User should be able to sort the estimate grid rows in descending order based on the labor total by clicking again on the respective row header", async () => {
    await estimateGridPage.clickLaborTotalColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnLaborTotal("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test11 - User should be able to sort the estimate grid rows in ascending order based on the material price by clicking on the respective row header", async () => {
    await estimateGridPage.clickMaterialPriceColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnMaterialPrice();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test12 - User should be able to sort the estimate grid rows in descending order based on the material price by clicking again on the respective row header", async () => {
    await estimateGridPage.clickMaterialPriceColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnMaterialPrice("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test13 - User should be able to sort the estimate grid rows in ascending order based on the material total by clicking on the respective row header", async () => {
    await estimateGridPage.clickMaterialTotalColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnMaterialTotal();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test14 - User should be able to sort the estimate grid rows in descending order based on the material total by clicking again on the respective row header", async () => {
    await estimateGridPage.clickMaterialTotalColumnHeader();
    await estimateGridPage.sortTheEstimateGridBasedOnMaterialTotal("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });
});