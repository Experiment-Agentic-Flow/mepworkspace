import { generateUniqueName } from "../../common/utils/name-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { CloseoutPage } from "../pages/closeout.page";
import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns } from "../pages/closeout-rental-equipment.page";
import { navigateToCloseoutPage } from "../../common/utils/navigation-helper.util";
import { addNewRentalEquipment } from "../utils/add-edit-delete-rental-equipment.util";
import { calculateSubTotal, calculateTotal, calculateTotalEquipmentCost } from "../utils/calculations-helper.util";

describe('Spec01 - add rental equipment tests', () => {
  const estimateName = generateUniqueName('AddScheduleItemsTests');
  const closeoutPage = new CloseoutPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await navigateToCloseoutPage();
    await closeoutPage.clickRentalEquipmentTab();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that two rental equipments are added by default', async () => {
    expect(await closeoutRentalEquipmentPage.getNumberOfDataRows()).toEqual(2);
  })

  it('FAILING !!! - Test02 ensure that new row added is saved correctly', async () => {
    await closeoutRentalEquipmentPage.clickAddPrelimsButton();
    await addNewRentalEquipment(0, ['Test Description','7','30','Daily','15.99','8.99','5.50','7.77']);
    expect(await closeoutRentalEquipmentPage.getAllCellValuesForRow(2)).toEqual([
      'Test Description',
      '7',
      '30',
      'Daily',
      '15.99',
      '3,357.90',
      '8.99',
      '5.50',
      '7.77',
      '4,161.07'
    ]);
  })

  it('Test03 ensure that sub total calculation is correct when new row is added', async () => {
    const expectedSubTotal = await calculateSubTotal(2);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(2, RentalEquipmentGridColumns.SubTotal)).toEqual(expectedSubTotal);
  })

  it('Test04 ensure that total calculation is correct', async () => {
    const expectedTotal = await calculateTotal(2);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(2, RentalEquipmentGridColumns.Total)).toEqual(expectedTotal);
  })

  it('Test05 ensure that total equipment cost is correct', async () => {
    const expectedTotalRentalEquipmentCost = await calculateTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$'+expectedTotalRentalEquipmentCost);
  })

  it('Test06 add a new row and ensure that total equipment cost is correct', async () => {
    await closeoutRentalEquipmentPage.clickAddPrelimsButton();
    await addNewRentalEquipment(0, ['Aerial Lift - JLG','2','2','Monthly','1500.00','6.00','12.00','10.00']);
    const expectedTotal = await calculateTotal(2);
    expect(await closeoutRentalEquipmentPage.getValueInGridCell(2, RentalEquipmentGridColumns.Total)).toEqual(expectedTotal);
    const expectedTotalRentalEquipmentCost = await calculateTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$'+expectedTotalRentalEquipmentCost);
  })
})