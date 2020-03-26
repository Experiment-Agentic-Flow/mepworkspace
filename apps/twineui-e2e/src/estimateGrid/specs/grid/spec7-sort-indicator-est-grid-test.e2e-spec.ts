import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { SortTableGlobals } from "../../../../../../apps/twineui-e2e/src/globals/sort-table-global";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

describe("Validate Sort indicator in the estimate grid", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.addSampleCostLibraryItemsToEstimateGrid(1);
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.selectAnyOfTheSystemViewsFromAvailableViewsComboboxList(1);
    await estimateGridPage.clickItemDescriptionColumnHeader();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  

  it("Test01 - Make sure that clicking on the sort indicator flips the order of sorting on the current column", async () => {
    await estimateGridPage.clickItemDescSortIndicator();
    expect(await estimateGridPage.isDescendingSortIndicatorDisplayedNextToItemDescColHeader()).toBe(true);
  });

  it("Test02 - If the user was sorting descending, clicking on the sort indicator should change the sort to ascending", async () => {
    await estimateGridPage.clickItemDescSortIndicator();
    await estimateGridPage.sortTheEstimateGridBasedOnItemDescription();
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it("Test03 - Make sure that the ascending sort indicator is displayed next to the column header name when the respective column is sorted in the ascending order", async () => {
    expect(await estimateGridPage.isAscendingSortIndicatorDisplayedNextToItemDescColHeader()).toBe(true);
  });

  it("Test04 - If the user was sorting acsending, clicking on the sort indicator should change the sort to descending", async () => {
    await estimateGridPage.clickItemDescSortIndicator();
    await estimateGridPage.sortTheEstimateGridBasedOnItemDescription("des");
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it("Test05 - Make sure that the descending sort indicator is displayed next to the column header name when the respective column is sorted in the descending order", async () => {
    expect(await estimateGridPage.isDescendingSortIndicatorDisplayedNextToItemDescColHeader()).toBe(true);
  });

  it("Test06 - Clicking anywhere in the header section flips the current sort order", async () => {
    await estimateGridPage.clickItemDescriptionColumnHeader();
    expect(await estimateGridPage.isAscendingSortIndicatorDisplayedNextToItemDescColHeader()).toBe(true);
  });
});