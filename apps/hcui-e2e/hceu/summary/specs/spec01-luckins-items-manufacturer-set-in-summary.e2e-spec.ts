import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../src/libs/search/utils/search-helper.util";
import { searchData } from "../../../test-data/search-data/search-data";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";
import { GroupingDropDownList } from "../../../src/libs/summary/pricedItems/pages/grouping-drop-down-list.page";
import { PricedItemsGridColumns } from "../../../src/libs/summary/pricedItems/pages/priced-items.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";

describe('Verify Manufacturer details for UK user', () => {

  const pickListArray = [searchData.searchInputData.picklistitem, searchData.searchInputData.picklistitem];
  const itemArray = [searchData.searchInputData.spotlightDescription, searchData.searchInputData.reducerDescription];
  const itemCatalogueArray = [searchData.searchInputData.spotlightCatalogue, searchData.searchInputData.reducerCatalogue];
  const itemManufacturerArray = [searchData.searchInputData.spotlightManufacturer, searchData.searchInputData.reducerManufacturer];
  const itemSizeArray = [searchData.searchInputData.spotlightSize, searchData.searchInputData.reducerSize];
  const itemQuantityArray = [searchData.searchInputData.spotlightQuantity, searchData.searchInputData.reducerQuantity];
  const estimateName = generateUniqueName('Luckins Items Manufacturer In Summary e2e');
  const drawingsPage = new DrawingsPage();
  const tickSheetPage = new TicksheetPage();
  const summaryPage = new SummaryPage();
  const groupingDropDownList = new GroupingDropDownList();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickTakeoffLink();
    /*await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff([searchData.searchInputData.system]);*/
    await addItemsToPicklist(itemCatalogueArray, itemSizeArray, itemQuantityArray);
    done();
  });

  it('Test01 Ensure manufacturer details listed for added luckins items in summary screen', async () => {
    await tickSheetPage.clickNextSummaryButton();
    expect(await summaryPage.getManufacturerName(0)).toContain(itemManufacturerArray[0]);
    expect(await summaryPage.getManufacturerName(1)).toContain(itemManufacturerArray[1]);
  });
  it('Test02 Ensure manufacturer column gets sorted in descending order', async () => {
    await summaryPage.clickManufacturerHeader();
    await summaryPage.clickManufacturerHeader();
    expect(await summaryPage.getManufacturerName(0)).toContain(itemManufacturerArray[1]);
    expect(await summaryPage.getManufacturerName(1)).toContain(itemManufacturerArray[0]);
  });
  it('Test03 Ensure manufacturer column gets sorted in ascending order', async () => {
    await summaryPage.clickManufacturerHeader();
    expect(await summaryPage.getManufacturerName(0)).toContain(itemManufacturerArray[0]);
    expect(await summaryPage.getManufacturerName(1)).toContain(itemManufacturerArray[1]);
  });
  it('Test04 Ensure filtering applies for manufacturer', async () => {
    await summaryPage.enterSearchText(itemManufacturerArray[0])
    expect(await summaryPage.getManufacturerCount()).toBe(1);
  });
  it('Test05 Ensure ability to clear filtering', async () => {
    await summaryPage.clickSearchClearIcon()
    expect(await summaryPage.getManufacturerCount()).toBe(2);
  });
  it('Test06 Ensure ability to group items based on manufacturer', async () => {
    await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Manufacturer, 0);
    expect(await summaryPage.getManufacturerGroupCount()).toBe(2);
  });
  it('Test07 Ensure grouped manufacturer values', async () => {
    expect(await summaryPage.getGroupedManufaturerValues(0)).toContain(itemManufacturerArray[0]);
    expect(await summaryPage.getGroupedManufaturerValues(1)).toContain(itemManufacturerArray[1]);
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 
