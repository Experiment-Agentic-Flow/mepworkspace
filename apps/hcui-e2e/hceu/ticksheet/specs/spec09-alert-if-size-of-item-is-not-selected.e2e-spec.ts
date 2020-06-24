import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { createNewCustomItem, addCustomItemToTakeoff,addSystemAndNavigateToTakeOff, addExistingCustomItemToTakeoffWithoutSelectingSize } from "../../../src/libs/search/utils/search-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { customItemData } from "../../../test-data/custom-item-data/custom-item-data";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CreateNewItemPopUpPage } from '../../../src/libs/takeoff-ticksheet/pages/createNewItemPopUp.page';
import { SearchAndCreateNewItemPopUpPage } from '../../../src/libs/takeoff-ticksheet/pages/searchAndCreateNewItemPopUp.page';
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";
import { SearchPage } from '../../../src/libs/search/pages/search.page';
import { TakeoffListsPage } from '../../../page-models/item-manager/takeoff-lists/takeoff-lists.page';


describe('Verify Adding Custom Item to Takeoff', () => {
    const estimateName = generateUniqueName('custom item e2e');
    const createNewItemPopUpPage = new CreateNewItemPopUpPage();
    const searchPage = new SearchPage();
    const tickSheetPage = new TicksheetPage();
    const drawingsPage = new DrawingsPage();
    const takeoffPage = new TakeoffPage();
    const summaryPage = new SummaryPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(async (done) => {
      await login();
      await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired );
      await drawingsPage.clickSelectSystemButton();
      await addSystemAndNavigateToTakeOff([customItemData.test1.system]);
      done();
    });
    it('Test01 Verify ability to add new custom item to takeoff with single size', async () => {
        await createNewCustomItem(customItemData.test1);
        await addCustomItemToTakeoff(customItemData.test1);
        await tickSheetPage.verifyAddedItemToTakeoffInGrid(0,customItemData.test1);
      });
      it('Test02 Alert when size of item not yet selected', async () => {
        await addExistingCustomItemToTakeoffWithoutSelectingSize(customItemData.test1);
        await new TakeoffListsPage().WaitForTooltipToBeVisible();
      });

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
      }); 
    });