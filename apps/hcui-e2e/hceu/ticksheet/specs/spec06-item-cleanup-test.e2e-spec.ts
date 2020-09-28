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
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";

describe('Estimate takeoff items clean up tests', () => {
  const estimateName = generateUniqueName('items cleanup e2e');
  const estimateName1 = generateUniqueName('items cleanup1 e2e');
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
    await openSearchWindow();
    await searchPage.addItemToPicklist(commonTakeoffTestData.searchData.searchKey);
    await tickSheetPage.clickBackToEstimateButton(estimateName);
    done();
  });
  it('Test01 Ensure estimate takeoff doesnt list items added to previous estimate', async () => {
    await createNewEstimate(estimateName1, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickTakeoffLink();
    /*await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);*/
    await tickSheetPage.clickStartTakeoffButton();
    await tickSheetPage.itemSelectInputBox.click();
    expect(await tickSheetPage.itemSelectInputBox.getText()).toEqual('');
    expect(await tickSheetPage.sizeSelectCell.getText()).toEqual('');
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    await deleteEstimate(estimateName1);
    done();
  });

});