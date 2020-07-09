import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutRentalEquipmentPage, GridColumns } from "../pages/closeout-rental-equipment.page";
import { rentalEquipmentData } from "../test-data/rental-rquipment-grid-data";

describe('Spec01 - add rental equipment tests - region ' + browser.params.login.region, () => {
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

  it('Test02 ensure that project total is zero by default before adding any equipment', async () => {
    const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.calculateProjectTotal(totalCost, projectTotal));
  })

  it('Test02 ensure that new row added is saved correctly and subtotal and total are correct', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.UKData3.Description,
          rentalEquipmentData.UKData3.Quantity,
          rentalEquipmentData.UKData3.Duration,
          rentalEquipmentData.UKData3.RateType,
          rentalEquipmentData.UKData3.Rate,
          rentalEquipmentData.UKData3.Markup);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual([
          rentalEquipmentData.UKData3.Description,
          rentalEquipmentData.UKData3.Quantity,
          rentalEquipmentData.UKData3.Duration,
          rentalEquipmentData.UKData3.RateType,
          rentalEquipmentData.UKData3.Rate,
          rentalEquipmentData.UKData3.SubTotal,
          rentalEquipmentData.UKData3.Markup,
          rentalEquipmentData.UKData3.Total]);
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.USData3.Description,
          rentalEquipmentData.USData3.Quantity,
          rentalEquipmentData.USData3.Duration,
          rentalEquipmentData.USData3.RateType,
          rentalEquipmentData.USData3.Rate,
          rentalEquipmentData.USData3.Tax,
          rentalEquipmentData.USData3.Overhead,
          rentalEquipmentData.USData3.Markup);
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual([
          rentalEquipmentData.USData3.Description,
          rentalEquipmentData.USData3.Quantity,
          rentalEquipmentData.USData3.Duration,
          rentalEquipmentData.USData3.RateType,
          rentalEquipmentData.USData3.Rate,
          rentalEquipmentData.USData3.SubTotal,
          rentalEquipmentData.USData3.Tax,
          rentalEquipmentData.USData3.Overhead,
          rentalEquipmentData.USData3.Markup,
          rentalEquipmentData.USData3.Total]);
        break;
    }
  })

  it('Test03 ensure that initial equipment cost is correct when new row is added', async () => {
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost(GridColumns.SubTotal));
  })

  it('Test04 ensure that total equipment cost is correct when new row is added', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost(GridColumns.Total));
  })

  it('Test05 ensure that project total is correct when new row is added', async () => {
    const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.calculateProjectTotal(totalCost, projectTotal));
  })

})