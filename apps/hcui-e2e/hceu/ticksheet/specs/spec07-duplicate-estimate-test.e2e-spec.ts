import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate ,duplicateEstimate} from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist, addLuckinsItemToTakeoff, openSearchWindow } from "../../../src/libs/search/utils/search-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { commonTakeoffTestData } from "../../../test-data/luckins-item-data/common-takeoff-test-data";
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';
import { DeselectOptions } from '../../../src/libs/estimates/pages/duplicate-estimate-pop-up.page';
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";

describe('Duplicate Estimate Tests', () => {
  const estimateName = generateUniqueName('duplicate estimate takeoff e2e');
  const duplicateEstimateName = generateUniqueName('duplicate estimate1 takeoff e2e');
  const tickSheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const takeoffPage = new TakeoffPage();
  const systemsPage = new SystemsPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
 
  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickTakeoffLink();
    /*await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);*/
    await addItemsToPicklist([commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
    await tickSheetPage.clickBackToEstimateButton(estimateName);
    done();
  });
  it('Test01 Verify items added to takeoff available in duplicate estimate', async () => {
    await duplicateEstimate(estimateName, duplicateEstimateName, [DeselectOptions.None]);
    await secondaryNavigationPage.clickTakeoffLink();
    /*await drawingsPage.clickSelectSystemButton();
    await systemsPage.clickBeginTakeoffButton();
    await takeoffPage.hasPageLoaded();*/
    await addLuckinsItemToTakeoff([commonTakeoffTestData.searchData.itemName], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, commonTakeoffTestData.searchData);
    await tickSheetPage.clickNextSummaryButton();
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    await deleteEstimate(duplicateEstimateName);
    done();
  });

});