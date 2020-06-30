import { generateUniqueName } from "../../common/utils/name-helper.util";
import { CloseoutPage } from "../pages/closeout.page";
import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../common/utils/navigation-helper.util";
import { rentalEquipmentData } from "../test-data/closeoutRentalEquipmentGrid-data";
import { browser } from "protractor";
import { CloseoutRentalEquipmentPage } from "../pages/closeout-rental-equipment.page";

describe('Spec01 - add rental equipment tests - region '+browser.params.login.region, () => {
  const estimateName = generateUniqueName('AddRentalEquipmentTests');
  const closeoutPage = new CloseoutPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        break;
    }
    await navigateToCloseoutPage();
    await closeoutPage.clickRentalEquipmentTab();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that two rental equipments are added by default', async () => {
    expect(await closeoutRentalEquipmentPage.grid.getNumberOfAllDataRows()).toEqual(2);
  })

  it('Test02 ensure that new row added is saved correctly', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.input.UKData[0]);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(2)).toEqual(rentalEquipmentData.validation.UKData);
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.input.USData[0]);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(2)).toEqual(rentalEquipmentData.validation.USData);
        break;
    }
  })

  it('Test03 ensure that sub total calculation is correct when new row is added', async () => {
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(2, closeoutRentalEquipmentPage.grid.columns['SubTotal'])).toEqual(await closeoutRentalEquipmentPage.grid.calculateSubTotal(2));
  })

  it('Test04 ensure that total calculation is correct', async () => {
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(2, closeoutRentalEquipmentPage.grid.columns['Total'])).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(2));
  })

  it('Test05 ensure that total equipment cost is correct', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalCost());
  })

  it('Test06 add one more row and ensure that total equipment cost is correct', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.input.UKData[1]);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(2)).toEqual(rentalEquipmentData.validation.UKData);
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.input.USData[1]);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(2)).toEqual(rentalEquipmentData.validation.USData);
        break;
    }
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalCost());
  })
})