import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { EstimateGridGlobals } from "../../../.././../../apps/twineui-e2e/src/globals/estimate-grid-globals";
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { protractor, browser } from "protractor";
import { AddEstimateItemDialogGlobals } from "../../../globals/add-estimate-item-dialog-global";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Validate the difference between Takeoff View and All Details View", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.addSampleCostLibraryItemsToEstimateGrid(1);
    await estimateGridPage.pushAddedItemsToTheTakeoffOrderList();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - In the Takeoff View, right-clicking on a column header should not contain sort ascending/descending as the context-menu options", async () => {
    await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
    expect(await estimateGridPage.getContextMenuOptions()).toEqual(jsonEstimateGridData.contextMenu.takeoffView);
  });

  it("Test02 - In the Takeoff View, Clicking on the column header should not sort the column", async () => {
    await estimateGridPage.clickItemDescriptionColumnHeader();
    await estimateGridPage.getListOfItemDescriptionFromEstGrid();
    const listOfItemDescriptionInAscOrderEstGrid = await EstimateGridGlobals.listOfItemDescriptionEstGrid.sort();
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).not.toEqual(listOfItemDescriptionInAscOrderEstGrid);
  });

  it("Test03 - User should be allowed to change the view", async () => {
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.selectAnyOfTheSystemViewsFromAvailableViewsComboboxList(1);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.twineViews[1])
  });

  it("Test04 - User should be allowed to add items to the estimate grid irrespective of the view in which the user is currently in", async () => {
    await estimateGridPage.addSampleCostLibraryItemsToEstimateGrid(4);
    await estimateGridPage.pushAddedItemsToTheTakeoffOrderList();
    await estimateGridPage.getListOfItemDescriptionFromEstGrid();
    const arrLength = await EstimateGridGlobals.listOfItemDescriptionEstGrid.length;
    expect(await EstimateGridGlobals.listOfItemDescriptionEstGrid[arrLength - 1]).toBe(AddEstimateItemDialogGlobals.listOfTakeoffItemDescription[0]);
  });

  it("Test05 - In the All Details View, right-clicking on a column header should contain sort ascending/descending as the context-menu options", async () => {
    await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
    expect(await estimateGridPage.getContextMenuOptions()).toEqual(jsonEstimateGridData.contextMenu.otherViews);
  });

  it("Test06 - In the All Details View, Clicking on the column header should sort the column", async () => {
    await estimateGridPage.clickItemDescriptionColumnHeader();
    await estimateGridPage.getListOfItemDescriptionFromEstGrid();
    const listOfItemDescriptionInAscOrderEstGrid = await EstimateGridGlobals.listOfItemDescriptionEstGrid.sort();
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).toEqual(listOfItemDescriptionInAscOrderEstGrid);
  });

  it("Test07 - Upon changing the view from All Details View to Takeoff View, the order of the estimate items should be the same as the order in which it was taken off", async () => {
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.selectAnyOfTheSystemViewsFromAvailableViewsComboboxList(0);
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).toEqual(EstimateGridGlobals.listOfItemsInTheTakeoffOrder);
  });
});