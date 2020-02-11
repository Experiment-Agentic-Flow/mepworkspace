import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { DrawingsPage } from "../../pages/drawings.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { selectPhysicalDrawingInGrid, renamePhysicalDrawingTo, openManageDrawingsDialogue, addPhysicalDrawings } from "../../utils/physical-drawing-helper.util";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { addTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { deleteDrawing } from "../../../../../../../common_e2e_files/utils/delete-drawings.util";
import { ManageDrawingListPage } from "../../../ticksheet/pages/manageDrawingList.page";
import { addSystems } from "../../../systems/utils/add-system-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../estimates/pages/create-estimate-pop-up.page";

describe('Spec03 - Delete physical drawing tests', () => {
  const estimateName = generateUniqueName('DeletePhysicalDrawingTests');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const ticksheetPage = new TicksheetPage();
  const estimatesPage = new EstimatesPage();
  const manageDrawingListPage = new ManageDrawingListPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
    await drawingsPage.clickContinueWithoutDrawingLink();
    await addSystems(['Chilled Water (Supply)','Chilled Water (Return)']);
    await systemsPage.clickBeginTakeoffButton();
    await addPhysicalDrawings('TestDrawing1','TestDrawing2','TestDrawing3');
    await ticksheetPage.selectDrawing('TestDrawing2');
    await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Supply)','Type L Hard Copper Tube PE','1', 45);
    await ticksheetPage.clickCancelTakeoffButton();
    await browser.sleep(1200);
    await ticksheetPage.selectDrawing('TestDrawing1');
    await addTakeoffItem('Carbon Steel, Std Wt, Groove-Chilled Water (Supply)', 'VIC 10 90 Elbow', '3/4', 78);
    await ticksheetPage.clickCancelTakeoffButton(); 
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that drawing can be deleted and drawing list is updated accordingly', async () => { 
    await openManageDrawingsDialogue();
    await manageDrawingListPage.deleteDrawing(2);
    await manageDrawingListPage.clickSaveButton();
    const drawingsInDropDownList = await ticksheetPage.getAllPhysicalDrawingsInDropDownList();
    expect(drawingsInDropDownList).toEqual(['TestDrawing1','TestDrawing2','No drawing']);
    await ticksheetPage.clickDrawingDropDown();
  })

  it('Test02 ensure that drawing with associated takeoff items cannot be deleted', async () => {  
    await openManageDrawingsDialogue();
    await manageDrawingListPage.deleteDrawing(0);
    const dialogMessage = await manageDrawingListPage.getDialogMessage();
    expect(dialogMessage).toEqual('You cannot remove this drawing because there are takeoffs already associated with it.');
    await manageDrawingListPage.clickOkButtonOnRemoveDrawingDialog();
  })

  it('Test03 ensure that drawing with associated takeoff items cannot be deleted', async () => {  
    await manageDrawingListPage.deleteDrawing(1);
    const dialogMessage = await manageDrawingListPage.getDialogMessage();
    expect(dialogMessage).toEqual('You cannot remove this drawing because there are takeoffs already associated with it.');
    await manageDrawingListPage.clickOkButtonOnRemoveDrawingDialog();
    await manageDrawingListPage.clickSaveButton();
  })

  it('Test04 ensure that when associated takeoff item for a drawing is deleted. drawing can be deleted', async () => {  
    await ticksheetPage.selectDrawing('TestDrawing1');
    await ticksheetPage.deleteTakeoffItem(0);
    await ticksheetPage.selectDrawing('TestDrawing2');
    await ticksheetPage.deleteTakeoffItem(0);
    await openManageDrawingsDialogue();
    await manageDrawingListPage.deleteDrawing(0);
    await manageDrawingListPage.deleteDrawing(0);
    await manageDrawingListPage.clickSaveButton();
    const drawingsInDropDownList = await ticksheetPage.getAllPhysicalDrawingsInDropDownList();
    expect(drawingsInDropDownList).toEqual(['No drawing']);
    await ticksheetPage.clickDrawingDropDown();
  })

  it('Test05 ensure that default drawing is not blank when all drawings are deleted', async () => {  
    const defaultDrawingInDrawingDropDownBox = await ticksheetPage.getTextInDrawingSelectComboBox();
    expect(defaultDrawingInDrawingDropDownBox).toEqual('No drawing');
  })

  it('Test05 ensure that drawing with the same name as deleted drawing can be created', async () => {  
    await addPhysicalDrawings('TestDrawing1','TestDrawing2');
    const drawingsInDropDownList = await ticksheetPage.getAllPhysicalDrawingsInDropDownList();
    expect(drawingsInDropDownList).toEqual(['TestDrawing1','TestDrawing2','No drawing']);
  })
})



