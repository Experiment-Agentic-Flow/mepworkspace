import { generateUniqueName } from "../../common/utils/name-helper.util";
import { SystemsPage } from "../../systems/pages/systems.page";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { addSystems } from "../../systems/utils/add-system-helper.util";
import { EstimateSetupPage } from "../../estimate-setup/pages/estimate-setup.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { setDrawingScale } from "../../takeoff/utils/set-drawing-scale-helper.util";
import { navigateToTicksheetPage} from "../../common/utils/navigation-helper.util";
import { TicksheetPage } from "../pages/ticksheet.page";
import { SearchAndCreateNewItemPopUpPage } from "../../takeoff-ticksheet/searchAndCreateNewItemPopUp.page";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";

describe('Spec01 - Clear item search tests', () => {
  const estimateName = generateUniqueName('ClearItemSearchTests');
  const systemsPage = new SystemsPage();
  const estimateSetupPage = new EstimateSetupPage();
  const drawingsPage = new DrawingsPage();
  const ticksheetPage = new TicksheetPage();
  const takeoffPage = new TakeoffPage();
  const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();
  const drawingName = 'E1.1 - Trimble WCO';

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await drawingsPage.uploadSingleFile(drawingName);
    await estimateSetupPage.clickSystemsLink();
    await addSystems(['Chilled Water (Return)']);
    await systemsPage.clickBeginTakeoffButton();
    await setDrawingScale([drawingName]);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that search input box is cleared when clicked on clear button - takeoff page', async () => {
    await takeoffPage.clickStartTakeoffButton();
    await takeoffPage.clickItemSelectCell();
    await takeoffPage.clickSearchAndCreateItemLink();
    await searchAndCreateNewItemPopUpPage.enterSearchText('Pipe');
    await searchAndCreateNewItemPopUpPage.clearSearch();
    expect(await searchAndCreateNewItemPopUpPage.getTextInSeachInputBox()).toEqual('');
    await searchAndCreateNewItemPopUpPage.cancelSearch();
  })

  it('Test02 ensure that search input box is cleared when clicked on clear button - ticksheet page', async () => {
    await navigateToTicksheetPage();
    await ticksheetPage.clickStartTakeoffButton();
    await ticksheetPage.clickItemSelectCell();
    await ticksheetPage.clickSearchAndCreateItemLink();
    await searchAndCreateNewItemPopUpPage.enterSearchText('Pipe');
    await searchAndCreateNewItemPopUpPage.clearSearch();
    expect(await searchAndCreateNewItemPopUpPage.getTextInSeachInputBox()).toEqual('');
    await searchAndCreateNewItemPopUpPage.cancelSearch();
  })

})





