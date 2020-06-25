import { generateUniqueName } from "../../common/utils/name-helper.util";
import { login, selectCustomer } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { CloseoutPage } from "../pages/closeout.page";
import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns } from "../pages/closeout-rental-equipment.page";
import { navigateToCloseoutPage } from "../../common/utils/navigation-helper.util";
import { addNewRentalEquipment } from "../utils/add-edit-delete-rental-equipment.util";
import { calculateSubTotal, calculateTotal, calculateTotalEquipmentCost } from "../utils/calculations-helper.util";
import { CommonGridsPage, Grids } from "../../common/pages/commonGridsPage.page";
import { addNewRow } from "../../common/utils/common-grid-helper.util";
import { browser } from "protractor";
import { calculateSubTotalNew, calculateTotalNew, calculateTotalCostNew } from "../../common/pages/commonGridCalculations-helper.page";

describe('Spec01 - add rental equipment tests', () => {
  const estimateName = generateUniqueName('AddRentalEquipmentTests');
  const closeoutPage = new CloseoutPage();
  const closeoutRentalEquipmentUKPage = new CloseoutRentalEquipmentPage('UK');
  const closeoutRentalEquipmentUSPage = new CloseoutRentalEquipmentPage('US');

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await navigateToCloseoutPage();
    await closeoutPage.clickRentalEquipmentTab();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that two rental equipments are added by default', async () => {
    expect(await closeoutRentalEquipmentUSPage.grid.getNumberOfAllDataRows()).toEqual(2);
  })

  it('Test02 ensure that new row added is saved correctly', async () => {
    await closeoutRentalEquipmentUSPage.clickAddPrelimsButton();
    await closeoutRentalEquipmentUSPage.grid.addNewRow(['Test Description','7','30','Days','15.99','8.99','5.50','7.77']);
    expect(await closeoutRentalEquipmentUSPage.grid.getAllCellValuesForRow(2)).toEqual([
      'Test Description',
      '7',
      '30',
      'Days',
      '15.99',
      '3,357.90',
      '8.99',
      '5.50',
      '7.77',
      '4,161.07'
    ]);
  })

  // fit('Test02 ensure that new row added is saved correctly', async () => {
  //   await addNewRow(Grids.CloseoutRentalEquipmentGrid, GridColumns.UKRentalEquipmentGridColumns, ['Test Description','7','30','Days','15.99','5.50']);
  //   expect(await commonGridsPage.getAllCellValuesForRow(Grids.CloseoutRentalEquipmentGrid, GridColumns.UKRentalEquipmentGridColumns,2)).toEqual([
  //     'Test Description',
  //     '7',
  //     '30',
  //     'Days',
  //     '15.99',
  //     '3,357.90',
  //     '5.50',
  //     '3,542.58'
  //   ]);
  // })

  it('Test03 ensure that sub total calculation is correct when new row is added', async () => {
    const gridColumns :any[] = [GridColumns.USRentalEquipmentGridColumns.Quantity, GridColumns.USRentalEquipmentGridColumns.RentalLength, GridColumns.USRentalEquipmentGridColumns.RentalRate]
    const expectedSubTotal = await calculateSubTotalNew(Grids.CloseoutRentalEquipmentGrid,gridColumns ,2, 'en-US');
    expect(await commonGridsPage.getValueInGridCell(Grids.CloseoutRentalEquipmentGrid, 2, GridColumns.USRentalEquipmentGridColumns.SubTotal)).toEqual(expectedSubTotal);
  })

  it('Test04 ensure that total calculation is correct', async () => {
    const gridColumns :any[] = [GridColumns.USRentalEquipmentGridColumns.Tax, GridColumns.USRentalEquipmentGridColumns.Overhead, GridColumns.UKRentalEquipmentGridColumns.Markup]
    const expectedTotal = await calculateTotalNew(Grids.CloseoutRentalEquipmentGrid, GridColumns.USRentalEquipmentGridColumns, gridColumns, 2, 'en-US');
    expect(await commonGridsPage.getValueInGridCell(Grids.CloseoutRentalEquipmentGrid, 2, GridColumns.USRentalEquipmentGridColumns.Total)).toEqual(expectedTotal);
  })

  it('Test05 ensure that total equipment cost is correct', async () => {
    const expectedTotalRentalEquipmentCost = await calculateTotalCostNew(Grids.CloseoutRentalEquipmentGrid, GridColumns.USRentalEquipmentGridColumns, 'en-US');
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$'+expectedTotalRentalEquipmentCost);
  })

  it('Test06 add a new row and ensure that total equipment cost is correct', async () => {
    await closeoutRentalEquipmentPage.clickAddPrelimsButton();
    await addNewRow(Grids.CloseoutRentalEquipmentGrid, GridColumns.USRentalEquipmentGridColumns, ['Aerial Lift - JLG','2','2','Monthly','1500.00','6.00','12.00','10.00']);
    const gridColumns :any[] = [GridColumns.USRentalEquipmentGridColumns.Tax, GridColumns.USRentalEquipmentGridColumns.Overhead, GridColumns.UKRentalEquipmentGridColumns.Markup]
    const expectedTotal = await calculateTotalNew(Grids.CloseoutRentalEquipmentGrid, GridColumns.USRentalEquipmentGridColumns, gridColumns, 2, 'en-US');
    expect(await commonGridsPage.getValueInGridCell(Grids.CloseoutRentalEquipmentGrid, 2, GridColumns.USRentalEquipmentGridColumns.Total)).toEqual(expectedTotal);
    const expectedTotalRentalEquipmentCost = await calculateTotalCostNew(Grids.CloseoutRentalEquipmentGrid, GridColumns.USRentalEquipmentGridColumns, 'en-US');
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$'+expectedTotalRentalEquipmentCost);
  })
})