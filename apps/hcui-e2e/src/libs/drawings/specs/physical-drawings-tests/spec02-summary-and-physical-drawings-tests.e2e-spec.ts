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
import { SummaryPage } from "../../../summary/pages/summary.page";
import { GroupingDropDownList } from "../../../summary/pricedItems/pages/grouping-drop-down-list.page";
import { PricedItemsGridColumns, PricedItemsPage } from "../../../summary/pricedItems/pages/priced-items.page";
import { addSystems } from "../../../systems/utils/add-system-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { EstimateSetupPage } from "../../../estimate-setup/pages/estimate-setup.page";
import { SecondaryNavigationPage } from "common_e2e_files/pages/ui-common/secondary-navigation.page";

describe('Spec02 - Summary and physical drawings tests', () => {
  const estimateName = generateUniqueName('SummaryAndPhysicalDrawingTests');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const ticksheetPage = new TicksheetPage();
  const estimatesPage = new EstimatesPage();
  const pricedItemsPage = new PricedItemsPage();
  const groupingDropDownList = new GroupingDropDownList();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
    await secondaryNavigationPage.clickSystemsLink();
    await addSystems(['Chilled Water (Supply)','Chilled Water (Return)']);
    await systemsPage.clickBeginTakeoffButton();
    await addPhysicalDrawings('TestDrawing1', 'TestDrawing2');
    await browser.sleep(1200);
    await ticksheetPage.selectDrawing('No drawing');
    await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
    await browser.sleep(1200);
    await ticksheetPage.selectDrawing('TestDrawing1');
    await addTakeoffItem('Carbon Steel, Std Wt, Groove-Chilled Water (Supply)', 'VIC 10 90 Elbow', '3/4', 78);
    await browser.sleep(1200);
    await ticksheetPage.selectDrawing('TestDrawing2');
    await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1', 45);   
    await ticksheetPage.clickNextSummaryButton();
    await browser.driver.sleep(2000);
    await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing, 0);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that uploaded takeoff items are displayed under correct group on summary page - TestDrawing1 group', async () => {
    await pricedItemsPage.expandGroup('TestDrawing1');
    const allColumnValues = await pricedItemsPage.getAllCellValuesForRow(0);
    expect(allColumnValues).toEqual(['Elbow', 'VIC 10 90 Elbow', '3/4', 'Victaulic', '','78.00 ',  '237.50', '1.000','237.50','0.398', '18,525.00', '31.044'])
    await pricedItemsPage.collapseGroup('TestDrawing1');
  })

  it('Test02 ensure that uploaded takeoff items are displayed under correct group on summary page - TestDrawing2 group', async () => {
    await pricedItemsPage.expandGroup('TestDrawing2');
    const allColumnValues = await pricedItemsPage.getAllCellValuesForRow(0);
    expect(allColumnValues).toEqual(['Pipe', 'Type L Hard Copper Tube PE', '1', 'Cambridge-Lee', '','45.00 ', '6.29', '1.000', '6.29', '0.053', '283.05', '2.385'])
    await pricedItemsPage.collapseGroup('TestDrawing2');
  })

  it('Test03 ensure that uploaded takeoff items are displayed under correct group on summary page - No Drawing group', async () => {
    await pricedItemsPage.expandGroup('No Drawing');
    const allColumnValues = await pricedItemsPage.getAllCellValuesForRow(0);
    expect(allColumnValues).toEqual(['Pipe', 'Type L Hard Copper Tube PE', '1-1/4', 'Cambridge-Lee','', '145.00 ', '8.71', '1.000', '8.71', '0.060', '1,262.95', '8.700'])
    await pricedItemsPage.collapseGroup('No Drawing');
  })

  it('Test04 ensure that uploaded takeoff items are displayed under correct group on summary page after drawing is renamed', async () => {
    await browser.get(browser.baseUrl + '/ticksheet');
    await openManageDrawingsDialogue();
    await selectPhysicalDrawingInGrid(' TestDrawing1 ');
    await renamePhysicalDrawingTo('NewTestDrawing1');
    await ticksheetPage.clickNextSummaryButton();
    await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing, 0);
    await pricedItemsPage.expandGroup('NewTestDrawing1');
    const allColumnValues = await pricedItemsPage.getAllCellValuesForRow(0);
    expect(allColumnValues).toEqual(['Elbow', 'VIC 10 90 Elbow', '3/4', 'Victaulic', '','78.00 ',  '237.50', '1.000','237.50','0.398', '18,525.00', '31.044'])
    await pricedItemsPage.collapseGroup('NewTestDrawing1');
  })
})



