import { browser } from 'protractor';
import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist, addLuckinsItemToTakeoff, openSearchWindow } from "../../../src/libs/search/utils/search-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { commonTakeoffTestData } from "../../../test-data/luckins-item-data/common-takeoff-test-data";
import { SearchPage } from '../../../src/libs/search/pages/search.page';
import { addPhysicalDrawings } from "../../../src/libs/drawings/utils/physical-drawing-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";

describe('Drawing lists tests', () => {
  const estimateName = generateUniqueName('drawing lists e2e');
  const tickSheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const searchPage = new SearchPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickTakeoffLink();
    /*await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);*/
    await addItemsToPicklist([commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
    await addPhysicalDrawings('TestDrawing1');
    await tickSheetPage.selectDrawing('TestDrawing1');
    done();
  });
  it('Test01 Verify adding same item to new drawing list', async () => {
    await addItemsToPicklist([commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, commonTakeoffTestData.searchData);
  });
  it('Test02 Verify adding another item to new drawing list', async () => {
    await addItemsToPicklist([commonTakeoffTestData.searchData1.searchKey], [commonTakeoffTestData.searchData1.size], [commonTakeoffTestData.searchData1.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, commonTakeoffTestData.searchData1);
    await tickSheetPage.clickNextSummaryButton();
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

});