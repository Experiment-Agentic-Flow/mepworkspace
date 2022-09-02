import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { SortTableGlobals } from "../../../../../../apps/twineui-e2e/src/globals/sort-table-global";
import { GroupSortPage } from "../../pages/group-sort.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe("Sort estimate grid by clicking on column headers", () => {
  
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.addSampleCostLibraryItemsToEstimateGrid(1);
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.selectAnyOfTheSystemViewsFromAvailableViewsComboboxList(1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be able to sort the estimate grid rows in ascending order based on the item description from the context menu", async () => {
    await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
    await groupSortPage.clickSortColumnAToZ();
    await estimateGridPage.sortTheEstimateGridBasedOnItemDescription();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test02 - User should be able to sort the estimate grid rows in descending order based on the item description from the context menu", async () => {
    await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
    await groupSortPage.clickSortColumnZToA();
    await estimateGridPage.sortTheEstimateGridBasedOnItemDescription("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test03 - User should be able to sort the estimate grid rows in ascending order based on the takeoff quantity from the context menu", async () => {
    await estimateGridPage.rightClickOnTakeoffQuantityColumnHeader();
    await groupSortPage.clickSortColumnAToZ();
    await estimateGridPage.sortTheEstimateGridBasedOnTakeoffQuantity();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test04 - User should be able to sort the estimate grid rows in descending order based on the takeoff quantity from the context menu", async () => {
    await estimateGridPage.rightClickOnTakeoffQuantityColumnHeader();
    await groupSortPage.clickSortColumnZToA();
    await estimateGridPage.sortTheEstimateGridBasedOnTakeoffQuantity("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test05 - User should be able to sort the estimate grid rows in ascending order based on the unit from the context menu", async () => {
    await estimateGridPage.rightClickOnUnitColumnHeader();
    await groupSortPage.clickSortColumnAToZ();
    await estimateGridPage.sortTheEstimateGridBasedOnUnit();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test06 - User should be able to sort the estimate grid rows in descending order based on the unit from the context menu", async () => {
    await estimateGridPage.rightClickOnUnitColumnHeader();
    await groupSortPage.clickSortColumnZToA();
    await estimateGridPage.sortTheEstimateGridBasedOnUnit("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test07 - User should be able to sort the estimate grid rows in ascending order based on the labor hours from the context menu", async () => {
    await estimateGridPage.rightClickOnLaborHoursColumnHeader();
    await groupSortPage.clickSortColumnAToZ();
    await estimateGridPage.sortTheEstimateGridBasedOnLaborHours();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test08 - User should be able to sort the estimate grid rows in descending order based on the labor hours from the context menu", async () => {
    await estimateGridPage.rightClickOnLaborHoursColumnHeader();
    await groupSortPage.clickSortColumnZToA();
    await estimateGridPage.sortTheEstimateGridBasedOnLaborHours("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test09 - User should be able to sort the estimate grid rows in ascending order based on the labor total from the context menu", async () => {
    await estimateGridPage.rightClickOnLaborTotalColumnHeader();
    await groupSortPage.clickSortColumnAToZ();
    await estimateGridPage.sortTheEstimateGridBasedOnLaborTotal();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test10 - User should be able to sort the estimate grid rows in descending order based on the labor total from the context menu", async () => {
    await estimateGridPage.rightClickOnLaborTotalColumnHeader();
    await groupSortPage.clickSortColumnZToA();
    await estimateGridPage.sortTheEstimateGridBasedOnLaborTotal("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test11 - User should be able to sort the estimate grid rows in ascending order based on the material price from the context menu", async () => {
    await estimateGridPage.rightClickOnMaterialPriceColumnHeader();
    await groupSortPage.clickSortColumnAToZ();
    await estimateGridPage.sortTheEstimateGridBasedOnMaterialPrice();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test12 - User should be able to sort the estimate grid rows in descending order based on the material price from the context menu", async () => {
    await estimateGridPage.rightClickOnMaterialPriceColumnHeader();
    await groupSortPage.clickSortColumnZToA();
    await estimateGridPage.sortTheEstimateGridBasedOnMaterialPrice("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test13 - User should be able to sort the estimate grid rows in ascending order based on the material total from the context menu", async () => {
    await estimateGridPage.rightClickOnMaterialTotalColumnHeader();
    await groupSortPage.clickSortColumnAToZ();
    await estimateGridPage.sortTheEstimateGridBasedOnMaterialTotal();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test14 - User should be able to sort the estimate grid rows in descending order based on the material total from the context menu", async () => {
    await estimateGridPage.rightClickOnMaterialTotalColumnHeader();
    await groupSortPage.clickSortColumnZToA();
    await estimateGridPage.sortTheEstimateGridBasedOnMaterialTotal("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });
});