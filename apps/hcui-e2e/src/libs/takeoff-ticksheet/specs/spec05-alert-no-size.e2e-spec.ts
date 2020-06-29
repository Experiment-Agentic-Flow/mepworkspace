import { generateUniqueName } from "../../common/utils/name-helper.util";
import { CreateNewItemPopUpPage } from "../pages/createNewItemPopUp.page";
import { SearchPage } from "../../search/pages/search.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { SummaryPage } from "../../summary/pages/summary.page";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { addSystemAndNavigateToTakeOff } from "../../search/utils/search-helper.util";
import { customItemData } from "apps/hcui-e2e/test-data/custom-item-data/custom-item-data";
import { TakeoffListsPage } from "apps/hcui-e2e/page-models/item-manager/takeoff-lists/takeoff-lists.page";
import { addTakeoffItem, addTakeoffItemWithoutSize } from "../../ticksheet/utils/upload-takeoff-item-helper.util";
import { AddTakeoffPage } from "../pages/add-takeoff.page";
import { browser } from "protractor";
import { EstimateSetupPage } from "../../estimate-setup/pages/estimate-setup.page";
import { addSystems } from "../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../systems/pages/systems.page";
import { navigateToTicksheetPage } from "../../common/utils/navigation-helper.util";

fdescribe('Verify Adding Custom Item to Takeoff', () => {
  const estimateName = generateUniqueName('alert no size e2e');
  const createNewItemPopUpPage = new CreateNewItemPopUpPage();
  const searchPage = new SearchPage();
  const ticksheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const takeoffPage = new TakeoffPage();
  const summaryPage = new SummaryPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const addTakeoffPage = new AddTakeoffPage();
  const estimateSetupPage = new EstimateSetupPage();
  const systemsPage = new SystemsPage();

    beforeAll(async (done) => {
      await login();
      await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit );
      await estimateSetupPage.clickSystemsLink();
      await addSystems(['Chilled Water (Return)']);
      await systemsPage.clickBeginTakeoffButton();
      done();
    });

    afterAll(async (done) => {
      await deleteEstimate(estimateName);
      done();
    }); 

    it('Test01 Should an alert appear when no selecting a size', async () => {
    await navigateToTicksheetPage();
    await addTakeoffItemWithoutSize('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', 189);
    //await browser.actions().mouseMove(addTakeoffPage.sizeWarningTooltip).perform();
    await addTakeoffPage.WaitForTooltipToBeVisible();
    expect(await addTakeoffPage.sizeWarningTooltip.getText()).toBe('Please enter a size');
  });
}); 