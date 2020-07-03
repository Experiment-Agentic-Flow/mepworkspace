import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutRentalEquipmentPage, GridColumns } from "../pages/closeout-rental-equipment.page";
import { rentalEquipmentData } from "../test-data/rental-rquipment-grid-data";

describe('Spec01 - add rental equipment tests - region '+browser.params.login.region, () => {
  const estimateName = generateUniqueName('AddRentalEquipmentTests');
  const closeoutPage = new CloseoutPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  let projectTotal;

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
    projectTotal = await closeoutRentalEquipmentPage.getProjectTotal();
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
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.UKData[2].input);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual(rentalEquipmentData.UKData[2].validation);
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.USData[2].input);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual(rentalEquipmentData.USData[2].validation);
        break;
    }
  })

  it('Test03 ensure that sub total, total, initial equipment cost, total equipment cost and project total are correct when new row is added', async () => {
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(3, GridColumns.SubTotal)).toEqual(await closeoutRentalEquipmentPage.grid.calculateSubTotal(3));
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(3, GridColumns.Total)).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(3));
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost());
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost());
    const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateProjectTotal(totalCost, projectTotal));
  })

  it('Test04 add one more row and ensure that total equipment cost is correct', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.UKData[3].input);
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.USData[3].input);
        break;
    }
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost());
  })
})