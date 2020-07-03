import { browser } from "protractor";
import { CloseoutRentalEquipmentPage } from "../pages/closeout-rental-equipment.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { navigateToCloseoutPage, navigateToSummaryPage } from "../../../common/utils/navigation-helper.util";
import { rentalEquipmentData } from "../test-data/rental-rquipment-grid-data";

describe('Spec03 - delete rental equipment tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('DeleteRentalEquipmentTests');
  const closeoutPage = new CloseoutPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  let projectTotal = '';

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await navigateToCloseoutPage();
        await closeoutPage.clickRentalEquipmentTab();
        projectTotal = await closeoutRentalEquipmentPage.getProjectTotal();
        await closeoutRentalEquipmentPage.grid.addMultipleRows(3, [rentalEquipmentData.UKData[2].input, rentalEquipmentData.UKData[3].input, rentalEquipmentData.UKData[4].input]);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToCloseoutPage();
        await closeoutPage.clickRentalEquipmentTab();
        projectTotal = await closeoutRentalEquipmentPage.getProjectTotal();
        await closeoutRentalEquipmentPage.grid.addMultipleRows(3, [rentalEquipmentData.USData[2].input, rentalEquipmentData.USData[3].input, rentalEquipmentData.USData[4].input]);
        break;
    }
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that correct rows are displayed when equipments are deleted', async () => {
    await closeoutRentalEquipmentPage.grid.deleteRow(1);
    await closeoutRentalEquipmentPage.grid.deleteRow(4);
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(1)).toEqual(rentalEquipmentData.UKData[1].validation);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(2)).toEqual(rentalEquipmentData.UKData[2].validation);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual(rentalEquipmentData.UKData[3].validation);
        break;
      case 'US':
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(1)).toEqual(rentalEquipmentData.USData[1].validation);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(2)).toEqual(rentalEquipmentData.USData[2].validation);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual(rentalEquipmentData.USData[3].validation);
    }
  })

  it('Test02 ensure that initial equipment cost, total esquipment cost and project total are correct when equipments are deleted', async () => {
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost())
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost());
    const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateProjectTotal(totalCost, projectTotal));
  })

  it('Test03 ensure that new grid with deleted items is saved ', async () => {
    await navigateToSummaryPage();
    await navigateToCloseoutPage();
    await closeoutPage.clickRentalEquipmentTab();
    expect(await closeoutRentalEquipmentPage.grid.getNumberOfAllDataRows()).toEqual(3);
  })
})