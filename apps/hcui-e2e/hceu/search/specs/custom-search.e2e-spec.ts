import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { openSearchWindow,createNewCustomItem, addCustomItemToTakeoff,addSystemAndNavigateToTakeOff } from "../../../src/libs/search/utils/search-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { customItemData } from "../../../test-data/custom-item-data/custom-item-data";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CreateNewItemPopUpPage } from '../../../src/libs/ticksheet/pages/createNewItemPopUp.page';
import { SearchAndCreateNewItemPopUpPage } from '../../../src/libs/ticksheet/pages/searchAndCreateNewItemPopUp.page';
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { browser } from 'protractor';

describe('Verify Adding Custom Item to Takeoff', () => {
  const estimateName = generateUniqueName('Custom Item e2e');
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const createNewItemPopUpPage = new CreateNewItemPopUpPage();
  const searchAndCreateNewItemPopUp = new SearchAndCreateNewItemPopUpPage();
  const tickSheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired );
    await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff();
    done();
  });

  it('Test01 Verify ability to add new custom item to takeoff', async () => {
    await createNewCustomItem(customItemData.test1);
    await addCustomItemToTakeoff(customItemData.test1);
    await tickSheetPage.verifyAddedCustomItem(0,customItemData.test1);
  });

  it('Test02 Verify ability to add another new custom item to takeoff', async () => {
    await createNewCustomItem(customItemData.test2);
    await addCustomItemToTakeoff(customItemData.test2);
    await tickSheetPage.verifyAddedCustomItem(0,customItemData.test2);
  });

  it('Test03 Verify ability to add new custom item to takeoff with different size and same item name', async () => {
    await createNewCustomItem(customItemData.test3);
    await addCustomItemToTakeoff(customItemData.test3);
    await tickSheetPage.verifyAddedCustomItem(0,customItemData.test3);
  });

  it('Test04 Verify ability to add new custom item to takeoff with same size and same item name', async () => {
    await createNewCustomItem(customItemData.test1);
    await addCustomItemToTakeoff(customItemData.test1);
    await tickSheetPage.verifyAddedCustomItem(0,customItemData.test1);
  });

  it('Test05 Verify inability to create custom item leaving item name field blank', async () => {
    await tickSheetPage.clickStartTakeoffButton();
    await tickSheetPage.clickSearchAndCreateItemLink();
    await searchAndCreateNewItemPopUp.clickCreateNewItemButton();
    expect(await createNewItemPopUpPage.clickCreateNewButtonAndValidateText()).toContain(customItemData.validationMessage);
    await createNewItemPopUpPage.clickCancelCreateNewItemButton();
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });
  
}); 