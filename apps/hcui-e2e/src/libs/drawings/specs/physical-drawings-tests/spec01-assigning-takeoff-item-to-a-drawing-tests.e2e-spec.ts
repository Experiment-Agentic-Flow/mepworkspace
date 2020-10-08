import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { DrawingsPage } from "../../pages/drawings.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { selectPhysicalDrawingInGrid, renamePhysicalDrawingTo, openManageDrawingsDialogue, addPhysicalDrawings } from "../../utils/physical-drawing-helper.util";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { addTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { addSystems } from "../../../systems/utils/add-system-helper.util";
import { browser } from "protractor";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToSystemsPage } from "../../../common/utils/navigation-helper.util";
import { EstimateSetupPage } from "../../../estimate-setup/pages/estimate-setup.page";
import * as drawingsResources from "../../../../../test-data/resources/drawings.resources.json";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";

describe('Spec01 - Assigning takeoff item to a physical drawing tests', () => {
  const estimateName = generateUniqueName('AssignTakeoffItemToDrawingTest');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const ticksheetPage = new TicksheetPage();
  const estimatesPage = new EstimatesPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
    await secondaryNavigationPage.clickSystemsLink();
    await addSystems(['Chilled Water (Supply)','Chilled Water (Return)']);
    await systemsPage.clickBeginTakeoffButton();
    await addPhysicalDrawings(drawingsResources.Drawing1, drawingsResources.Drawing2);
    await ticksheetPage.selectDrawing('TestDrawing1');
    await addTakeoffItem('Carbon Steel, Std Wt, Groove-Chilled Water (Supply)','VIC 10 90 Elbow','3/4', 78);
    await browser.sleep(1500);
    await ticksheetPage.selectDrawing('TestDrawing2');
    await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)','Type L Hard Copper Tube PE','1',45);
    await ticksheetPage.clickBackToEstimateButton(estimateName);
    await estimatesPage.clickOnEstimate(estimateName);
    await browser.sleep(2000);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that uploaded takeoff items are linked to correct physical drawing - TestDrawing1', async () => {  
    await ticksheetPage.selectDrawing(drawingsResources.Drawing1);
    expect(await ticksheetPage.getAllValuesForATakeoffItem()).toEqual(['  Carbon Steel, Std Wt, Groove', 'VIC 10 90 Elbow', '3/4', '78.00', '237.50', '1.000','237.50','E','0.398', '18,525.00', '31.044'])
  })

  it('Test02 ensure that uploaded takeoff items are linked to correct physical drawing - TestDrawing2', async () => {   
    await ticksheetPage.selectDrawing(drawingsResources.Drawing2);
    expect(await ticksheetPage.getAllValuesForATakeoffItem()).toEqual([ '  Copper, Type L, 95/5 Solder', 'Type L Hard Copper Tube PE', '1', '45.00', '6.29', '1.000','6.29','Ft','0.053', '283.05', '2.385' ])
  })

  it('Test03 ensure that correct takeoff items are linked to correct renamed drawing', async () => { 
    await openManageDrawingsDialogue();
    await selectPhysicalDrawingInGrid(' TestDrawing1 ');
    await renamePhysicalDrawingTo('NewTestDrawing1');
    await ticksheetPage.clickBackToEstimateButton(estimateName);
    await estimatesPage.clickOnEstimate(estimateName);
    await ticksheetPage.selectDrawing('NewTestDrawing1');
    expect(await ticksheetPage.getAllValuesForATakeoffItem()).toEqual(['  Carbon Steel, Std Wt, Groove', 'VIC 10 90 Elbow', '3/4', '78.00', '237.50', '1.000','237.50','E','0.398', '18,525.00', '31.044']);
  })
})



