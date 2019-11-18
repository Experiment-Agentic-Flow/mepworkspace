import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { DrawingsPage } from "../../pages/drawings.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { selectPhysicalDrawingInGrid, renamePhysicalDrawingTo, openManageDrawingsDialogue, addPhysicalDrawings } from "../../utils/physical-drawing-helper.util";
import { addChilledWaterSupplySystem } from "../../../systems/utils/add-system-helper.util";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { uploadTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";

describe('Assigning takeoff item to a physical drawing tests', () => {
  const estimateName = generateUniqueName('AssignTakeoffItemToDrawingTest');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const ticksheetPage = new TicksheetPage();
  const estimatesPage = new EstimatesPage();

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled();
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName);
    await drawingsPage.clickContinueWithoutDrawingLink();
    await addChilledWaterSupplySystem();
    await systemsPage.clickBeginTakeoffButton();
    await addPhysicalDrawings('TestDrawing1','TestDrawing2');
    await ticksheetPage.selectPhysicalDrawing('TestDrawing1');
    await uploadTakeoffItem('Carbon Steel, Std Wt, Groove','VIC 10 90 Elbow','3/4', 78);
    await ticksheetPage.selectPhysicalDrawing('TestDrawing2');
    await uploadTakeoffItem('Copper, Type L, 95/5 Solder','Type L Hard Copper Tube PE','1', 45);
    await ticksheetPage.clickBackToEstimateButton(estimateName);
    await estimatesPage.clickOnEstimate(estimateName);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 - ensure that uploaded takeoff items are linked to correct physical drawing - TestDrawing1', async () => {  
    await ticksheetPage.selectPhysicalDrawing('TestDrawing1');
    const allCellValues = await ticksheetPage.getAllValuesForATakeoffItem();
    await expect(allCellValues).toEqual(['  Carbon Steel, Std Wt, Groove', 'VIC 10 90 Elbow', '3/4', '78.00', '225.00', '0.398', '17,550.00', '31.044'])
  })

  it('Test02 - ensure that uploaded takeoff items are linked to correct physical drawing - TestDrawing2', async () => {   
    await ticksheetPage.selectPhysicalDrawing('TestDrawing2');
    const allCellValues = await ticksheetPage.getAllValuesForATakeoffItem();
    await expect(allCellValues).toEqual([ '  Copper, Type L, 95/5 Solder', 'Type L Hard Copper Tube PE', '1', '45.00', '6.54', '0.053', '294.30', '2.385' ])
  })

  it('Test03 - ensure that correct takeoff items are linked to correct renamed drawing', async () => { 
    await openManageDrawingsDialogue();
    await selectPhysicalDrawingInGrid('TestDrawing1');
    await renamePhysicalDrawingTo('NewTestDrawing1');
    await ticksheetPage.clickBackToEstimateButton(estimateName);
    await estimatesPage.clickOnEstimate(estimateName);
    await ticksheetPage.selectPhysicalDrawing('NewTestDrawing1');
    const allCellValues = await ticksheetPage.getAllValuesForATakeoffItem();
    await expect(allCellValues).toEqual(['  Carbon Steel, Std Wt, Groove', 'VIC 10 90 Elbow', '3/4', '78.00', '225.00', '0.398', '17,550.00', '31.044']);
  })
})



