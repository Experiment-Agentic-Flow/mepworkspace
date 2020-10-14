import { browser } from 'protractor';
import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { addLuckinsItemToTakeoff, openSearchWindow } from "../../../src/libs/search/utils/search-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { commonTakeoffTestData } from "../../../test-data/luckins-item-data/common-takeoff-test-data";
import { SearchPage } from '../../../src/libs/search/pages/search.page';
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { searchAndAddTakeoffItem, openContentSearchPopUp } from '../../../src/libs/takeoff-ticksheet/content-search/utils/content-search.util';

describe('Browser refresh test', () => {
  const estimateName = generateUniqueName('browser refresh e2e');
  const tickSheetPage = new TicksheetPage();
  const searchPage = new SearchPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickTakeoffLink();
    //await openSearchWindow();
    await searchAndAddTakeoffItem(commonTakeoffTestData.searchData.searchKey, 1);
    done();
  });
  it('Test01 Ensure items can be added to takeoff after browser refresh', async () => {
    await browser.refresh();
    await addLuckinsItemToTakeoff([commonTakeoffTestData.searchData.itemName], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, commonTakeoffTestData.searchData);
    await tickSheetPage.clickNextSummaryButton();
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

});