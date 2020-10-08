import { login } from "../utils/login-helper.util";
import { browser } from "protractor";
import { McaaAuthenticationPassPage } from "../pages/mcaa-authentication-pass.page";
import { editEstimate, deleteEstimate, createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { CreateEstimatePopUpPage, EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../summary/pricedItems/pages/priced-items.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { SystemsPage } from "../../systems/pages/systems.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { setDrawingScale } from "../../takeoff/utils/set-drawing-scale-helper.util";
import { mcaaAuthenticateUser } from "../utils/mcaa-authentication-helper.util";
import { addSystems } from "../../systems/utils/add-system-helper.util";
import { navigateToTicksheetPage } from "../../common/utils/navigation-helper.util";
import { addTakeoffItem } from "../../ticksheet/utils/upload-takeoff-item-helper.util";
import { EstimateSetupPage } from "../../estimate-setup/pages/estimate-setup.page";
import { SecondaryNavigationPage } from "common_e2e_files/pages/ui-common/secondary-navigation.page";

describe('Spec06 - Authenticate - Changing mcaa labor unit to Trimble labor and update to labor value test', () => {
  const mcaaAuthenticationPassPage = new McaaAuthenticationPassPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const ticksheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const estimatesPage = new EstimatesPage();
  const systemsPage = new SystemsPage();
  const takeoffPage = new TakeoffPage();
  const pricedItemsPage = new PricedItemsPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const estimateName = generateUniqueName('ChangingMCAALaborToTrimbleLabor');
  const drawingName = 'E1.1 - Trimble WCO';

  beforeAll(async (done) => {
    await login();
    await mcaaAuthenticateUser('56A3D6EFC7D3D75F0C99E68688888888');
    await mcaaAuthenticationPassPage.clickBackToEstimating();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 - ensure that takeoff items with correct labor unit and values are created for an estimate with mcaa labor unit', async () => {
    await createNewEstimate(estimateName, EstimateLaborUnits.MCAALabor, EstimateMeasurementUnits.USCustomaryUnit);
    await drawingsPage.uploadSingleFile(drawingName);
    await secondaryNavigationPage.clickSystemsLink();
    await addSystems(['Chilled Water (Return)']);
    await systemsPage.clickBeginTakeoffButton();
    await setDrawingScale([drawingName]);
    await navigateToTicksheetPage();
    await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1', 189);
    await ticksheetPage.clickBackToEstimateButton(estimateName);
    await editEstimate(estimateName);
    await createEstimatePopUpPage.selectLaborUnit(EstimateLaborUnits.TrimbleLabor);
    await createEstimatePopUpPage.saveEstimateAfterEdit(estimateName);
    await estimatesPage.clickOnEstimate(estimateName);
    await takeoffPage.navigateToSummaryPage();
    await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0)).toEqual(['0.053'])
  });
});

