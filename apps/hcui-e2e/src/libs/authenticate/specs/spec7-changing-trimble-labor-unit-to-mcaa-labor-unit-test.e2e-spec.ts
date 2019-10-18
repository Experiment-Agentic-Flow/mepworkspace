import { loginIfUserIsNotAlreadyLoggedIn } from "../utils/login-helper.util";
import { browser } from "protractor";
import { McaaAuthenticationPassPage } from "../pages/mcaa-authentication-pass.page";
import { editEstimate, deleteEstimate, createNewEstimateWithMCAALabor, createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { CreateEstimatePopUpPage } from "../../estimates/pages/create-estimate-pop-up.page";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../summary/pricedItems/pages/priced-items.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { SystemsPage } from "../../systems/pages/systems.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { addChilledWaterSupplySystem } from "../../systems/utils/add-system-helper.util";
import { setDrawingScale } from "../../takeoff/utils/set-drawing-scale-helper.util";
import { uploadSize1HardCopperTubeTypeL955Solder } from "../../ticksheet/utils/upload-takeoff-item-helper.util";
import { mcaaAuthenticateUser } from "../utils/mcaa-authentication-helper.util";

describe('Authenticate - Changing Trimble labor unit to MCAA labor unit and update to labor value tests', () => {
  const mcaaAuthenticationPassPage = new McaaAuthenticationPassPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const ticksheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const estimatesPage = new EstimatesPage();
  const systemsPage = new SystemsPage();
  const takeoffPage = new TakeoffPage();
  const pricedItemsPage = new PricedItemsPage();
  const estimateName = generateUniqueName('ChangingTrimbleLaborToMCAALabor');
  const fileName = 'E1.1 - Trimble WCO';

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled(false);
    await loginIfUserIsNotAlreadyLoggedIn();
    await mcaaAuthenticateUser('7D628005BCF44F56A3D6EFC201CDD3C9');
    await mcaaAuthenticationPassPage.clickBackToEstimating();  
    await browser.waitForAngularEnabled(true);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  fit('Test 1 - ensure that takeoff items with correct labor unit and values are created for an estimate with mcaa labor unit', async () => {   
    await createNewEstimate(estimateName);  
    await drawingsPage.uploadSingleFile(fileName);
    await drawingsPage.clickSelectSystemButton();
    await addChilledWaterSupplySystem();
    await systemsPage.clickBeginTakeoffButton();
    await setDrawingScale();    
    await browser.get(browser.baseUrl + '/ticksheet');
    await uploadSize1HardCopperTubeTypeL955Solder(55);
    await ticksheetPage.clickBackToEstimateButton(estimateName);
    await editEstimate(estimateName);
    await createEstimatePopUpPage.selectLaborUnit('MCAA Labor');
    await createEstimatePopUpPage.saveEstimateAfterEdit(estimateName);
    await estimatesPage.clickOnEstimate(estimateName);
    await takeoffPage.navigateToSummaryPage();
    await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0)).toEqual(['0.070'])
  });
});

