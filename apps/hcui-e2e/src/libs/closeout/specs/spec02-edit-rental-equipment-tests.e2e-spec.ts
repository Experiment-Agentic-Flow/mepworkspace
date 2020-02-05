import { generateUniqueName } from "../../common/utils/name-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { CloseoutPage } from "../pages/closeout.page";
import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns } from "../pages/closeout-rental-equipment.page";
import { navigateToCloseoutPage, navigateToSummaryPage } from "../../common/utils/navigation-helper.util";
import { deleteRentalEquipments, addMultipleRentalEquipments } from "../utils/add-edit-delete-rental-equipment.util";
import { calculateTotalEquipmentCost, calculateSubTotal, calculateTotal } from "../utils/calculations-helper.util";

describe('Spec02 - edit rental equipment tests', () => {
  const estimateName = generateUniqueName('EditRentalEquipmentTests');
  const closeoutPage = new CloseoutPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await navigateToCloseoutPage();
    await closeoutPage.clickRentalEquipmentTab();
    await deleteRentalEquipments([0, 1]);
    await addMultipleRentalEquipments(0, 3, [
      ['Aerial Lift - JLG', '2', '2', 'Monthly', '1500.00', '6.00', '12.00', '10.00'],
      ['Weld Machine', '2', '3', 'Monthly', '450.00', '6.00', '12.00', '10.00'],
      ['Aerial Lift - JLG', '7', '30', 'Hourly', '15.99', '9.00', '5.50', '7.77']
    ]);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that sub-total calculation is correct when quantity is changed', async () => {
    await closeoutRentalEquipmentPage.enterNewValueInGridCell(0, RentalEquipmentGridColumns.Quantity, '4');
    await closeoutRentalEquipmentPage.acceptNewGridValueUsingEnterKey(0, RentalEquipmentGridColumns.Quantity);
    const expectedSubTotal = await calculateSubTotal(0);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(0, RentalEquipmentGridColumns.SubTotal)).toEqual(expectedSubTotal);
  })

  it('Test02 ensure that total calculation is correct when quantity is changed', async () => {
    const expectedTotal = await calculateTotal(0);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(0, RentalEquipmentGridColumns.Total)).toEqual(expectedTotal);
  })

  it('Test03 ensure that total equipment cost is correct when quantity is changed', async () => {
    const expectedTotalRentalEquipmentCost = await calculateTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$' + expectedTotalRentalEquipmentCost);
  })

  it('Test04 ensure that sub-total calculation is correct when rental length is changed', async () => {
    await closeoutRentalEquipmentPage.enterNewValueInGridCell(0, RentalEquipmentGridColumns.RentalLength, '4');
    await closeoutRentalEquipmentPage.acceptNewGridValueUsingEnterKey(0, RentalEquipmentGridColumns.RentalLength);
    const expectedSubTotal = await calculateSubTotal(0);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(0, RentalEquipmentGridColumns.SubTotal)).toEqual(expectedSubTotal);
  })

  it('Test05 ensure that total calculation is correct when rental length is changed', async () => {
    const expectedTotal = await calculateTotal(0);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(0, RentalEquipmentGridColumns.Total)).toEqual(expectedTotal);
  })

  it('Test06 ensure that total equipment cost is correct when rental length is changed', async () => {
    const expectedTotalRentalEquipmentCost = await calculateTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$' + expectedTotalRentalEquipmentCost);
  })

  it('Test07 ensure that sub-total calculation is correct when rental rate is changed', async () => {
    await closeoutRentalEquipmentPage.enterNewValueInGridCell(0, RentalEquipmentGridColumns.RentalRate, '3000.00');
    await closeoutRentalEquipmentPage.acceptNewGridValueUsingEnterKey(0, RentalEquipmentGridColumns.RentalRate);
    const expectedSubTotal = await calculateSubTotal(0);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(0, RentalEquipmentGridColumns.SubTotal)).toEqual(expectedSubTotal);
  })

  it('Test08 ensure that total calculation is correct when rental rate is changed', async () => {
    const expectedTotal = await calculateTotal(0);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(0, RentalEquipmentGridColumns.Total)).toEqual(expectedTotal);
  })

  it('Test09 ensure that total equipment cost is correct when rental rate is changed', async () => {
    const expectedTotalRentalEquipmentCost = await calculateTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$' + expectedTotalRentalEquipmentCost);
  })

  it('Test10 ensure that total calculation is correct when tax is changed', async () => {
    await closeoutRentalEquipmentPage.enterNewValueInGridCell(0, RentalEquipmentGridColumns.Tax, '3.00');
    await closeoutRentalEquipmentPage.acceptNewGridValueUsingEnterKey(0, RentalEquipmentGridColumns.Tax);
    const expectedTotal = await calculateTotal(0);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(0, RentalEquipmentGridColumns.Total)).toEqual(expectedTotal);
  })

  it('Test11 ensure that total equipment cost is correct when tax is changed', async () => {
    const expectedTotalRentalEquipmentCost = await calculateTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$' + expectedTotalRentalEquipmentCost);
  })

  it('Test12 ensure that total calculation is correct when overhead is changed', async () => {
    await closeoutRentalEquipmentPage.enterNewValueInGridCell(0, RentalEquipmentGridColumns.Overhead, '6.00');
    await closeoutRentalEquipmentPage.acceptNewGridValueUsingEnterKey(0, RentalEquipmentGridColumns.Overhead);
    const expectedTotal = await calculateTotal(0);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(0, RentalEquipmentGridColumns.Total)).toEqual(expectedTotal);
  })

  it('Test13 ensure that total equipment cost is correct when overhead is changed', async () => {
    const expectedTotalRentalEquipmentCost = await calculateTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$' + expectedTotalRentalEquipmentCost);
  })

  it('Test14 ensure that total calculation is correct when markup is changed', async () => {
    await closeoutRentalEquipmentPage.enterNewValueInGridCell(0, RentalEquipmentGridColumns.Markup, '5.00');
    await closeoutRentalEquipmentPage.acceptNewGridValueUsingEnterKey(0, RentalEquipmentGridColumns.Markup);
    const expectedTotal = await calculateTotal(0);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(0, RentalEquipmentGridColumns.Total)).toEqual(expectedTotal);
  })

  it('Test15 ensure that total equipment cost is correct when markup is changed', async () => {
    const expectedTotalRentalEquipmentCost = await calculateTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$' + expectedTotalRentalEquipmentCost);
  })
})