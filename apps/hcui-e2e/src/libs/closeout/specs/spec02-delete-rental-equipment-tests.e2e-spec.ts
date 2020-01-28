import { generateUniqueName } from "../../common/utils/name-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { CloseoutPage } from "../pages/closeout.page";
import { CloseoutRentalEquipmentPage } from "../pages/closeout-rental-equipment.page";
import { navigateToCloseoutPage, navigateToSummaryPage } from "../../common/utils/navigation-helper.util";
import { deleteRentalEquipments, addMultipleRentalEquipments } from "../utils/add-edit-delete-rental-equipment.util";
import { calculateTotalEquipmentCost } from "../utils/calculations-helper.util";

describe('Spec02 - delete rental equipment tests', () => {
  const estimateName = generateUniqueName('DeleteRentalEquipmentTests');
  const closeoutPage = new CloseoutPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await navigateToCloseoutPage();
    await closeoutPage.clickRentalEquipmentTab();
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

  it('Test01 ensure that two rental equipments are added by default', async () => {
    expect(await closeoutRentalEquipmentPage.getNumberOfDataRows()).toEqual(5);
    await deleteRentalEquipments([0, 1]);
    expect(await closeoutRentalEquipmentPage.getNumberOfDataRows()).toEqual(3);
  })

  it('Test02 ensure that correct total equipment cost is displayed when equipments are deleted', async () => {
    let expectedTotalEquipmentCost = await calculateTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$'+expectedTotalEquipmentCost);
    await deleteRentalEquipments([0]);
    expectedTotalEquipmentCost = await calculateTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$'+expectedTotalEquipmentCost);
  })

  it('Test03 ensure that new grid with deleted items is saved ', async () => {
    await navigateToSummaryPage();
    await navigateToCloseoutPage();
    await closeoutPage.clickRentalEquipmentTab();
    expect(await closeoutRentalEquipmentPage.getNumberOfDataRows()).toEqual(2);
  })
})