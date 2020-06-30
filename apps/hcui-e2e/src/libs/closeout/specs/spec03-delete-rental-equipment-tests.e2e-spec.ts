import { generateUniqueName } from "../../common/utils/name-helper.util";
import { CloseoutPage } from "../pages/closeout.page";
import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSummaryPage } from "../../common/utils/navigation-helper.util";
import { rentalEquipmentData } from "../test-data/closeoutRentalEquipmentGrid-data";
import { browser } from "protractor";
import { CloseoutRentalEquipmentPage } from "../pages/closeout-rental-equipment.page";

describe('Spec03 - delete rental equipment tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('DeleteRentalEquipmentTests');
  const closeoutPage = new CloseoutPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await navigateToCloseoutPage();
        await closeoutPage.clickRentalEquipmentTab();
        await closeoutRentalEquipmentPage.grid.addMultipleRows(3, [rentalEquipmentData.input.UKData[1], rentalEquipmentData.input.UKData[2], rentalEquipmentData.input.UKData[3]]);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToCloseoutPage();
        await closeoutPage.clickRentalEquipmentTab();
        await closeoutRentalEquipmentPage.grid.addMultipleRows(3, [rentalEquipmentData.input.USData[1], rentalEquipmentData.input.USData[2], rentalEquipmentData.input.USData[3]]);
        break;
    }
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that two rental equipments are added by default', async () => {
    expect(await closeoutRentalEquipmentPage.grid.getNumberOfAllDataRows()).toEqual(5);
    await closeoutRentalEquipmentPage.grid.deleteMultipleRows([0, 1]);
    expect(await closeoutRentalEquipmentPage.grid.getNumberOfAllDataRows()).toEqual(3);
  })

  it('Test02 ensure that correct total equipment cost is displayed when equipments are deleted', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalCost());
    await closeoutRentalEquipmentPage.grid.deleteRow(0);
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalCost());
  })

  it('Test03 ensure that new grid with deleted items is saved ', async () => {
    await navigateToSummaryPage();
    await navigateToCloseoutPage();
    await closeoutPage.clickRentalEquipmentTab();
    expect(await closeoutRentalEquipmentPage.grid.getNumberOfAllDataRows()).toEqual(2);
  })
})