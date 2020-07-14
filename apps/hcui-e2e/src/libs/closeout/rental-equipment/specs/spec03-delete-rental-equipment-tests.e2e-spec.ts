import { browser } from "protractor";
import { CloseoutRentalEquipmentPage } from "../pages/closeout-rental-equipment.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { navigateToCloseoutPage, navigateToSummaryPage } from "../../../common/utils/navigation-helper.util";
import { rentalEquipmentData } from "../test-data/rental-rquipment-grid-data";
import { GridColumns } from "../../pages/closeout-rental-equipment.page";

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
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.UKData3.Description,
          rentalEquipmentData.UKData3.Quantity,
          rentalEquipmentData.UKData3.Duration,
          rentalEquipmentData.UKData3.RateType,
          rentalEquipmentData.UKData3.Rate,
          rentalEquipmentData.UKData3.Markup);
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.UKData4.Description,
          rentalEquipmentData.UKData4.Quantity,
          rentalEquipmentData.UKData4.Duration,
          rentalEquipmentData.UKData4.RateType,
          rentalEquipmentData.UKData4.Rate,
          rentalEquipmentData.UKData4.Markup);
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.UKData5.Description,
          rentalEquipmentData.UKData5.Quantity,
          rentalEquipmentData.UKData5.Duration,
          rentalEquipmentData.UKData5.RateType,
          rentalEquipmentData.UKData5.Rate,
          rentalEquipmentData.UKData5.Markup);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToCloseoutPage();
        await closeoutPage.clickRentalEquipmentTab();
        projectTotal = await closeoutRentalEquipmentPage.getProjectTotal();
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.USData3.Description,
          rentalEquipmentData.USData3.Quantity,
          rentalEquipmentData.USData3.Duration,
          rentalEquipmentData.USData3.RateType,
          rentalEquipmentData.USData3.Rate,
          rentalEquipmentData.USData3.Tax,
          rentalEquipmentData.USData3.Overhead,
          rentalEquipmentData.USData3.Markup);
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.USData4.Description,
          rentalEquipmentData.USData4.Quantity,
          rentalEquipmentData.USData4.Duration,
          rentalEquipmentData.USData4.RateType,
          rentalEquipmentData.USData4.Rate,
          rentalEquipmentData.USData4.Tax,
          rentalEquipmentData.USData4.Overhead,
          rentalEquipmentData.USData4.Markup);
        await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.USData5.Description,
          rentalEquipmentData.USData5.Quantity,
          rentalEquipmentData.USData5.Duration,
          rentalEquipmentData.USData5.RateType,
          rentalEquipmentData.USData5.Rate,
          rentalEquipmentData.USData5.Tax,
          rentalEquipmentData.USData5.Overhead,
          rentalEquipmentData.USData5.Markup);
        break;
    }
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that correct rows are displayed when equipments are deleted', async () => {
    await closeoutRentalEquipmentPage.grid.deleteRow(5);
    await closeoutRentalEquipmentPage.grid.deleteRow(2);
    await closeoutRentalEquipmentPage.grid.deleteRow(1);
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(1)).toEqual([
          rentalEquipmentData.UKData3.Description,
          rentalEquipmentData.UKData3.Quantity,
          rentalEquipmentData.UKData3.Duration,
          rentalEquipmentData.UKData3.RateType,
          rentalEquipmentData.UKData3.Rate,
          rentalEquipmentData.UKData3.SubTotal,
          rentalEquipmentData.UKData3.Markup,
          rentalEquipmentData.UKData3.Total]);
          expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(2)).toEqual([
            rentalEquipmentData.UKData4.Description,
            rentalEquipmentData.UKData4.Quantity,
            rentalEquipmentData.UKData4.Duration,
            rentalEquipmentData.UKData4.RateType,
            rentalEquipmentData.UKData4.Rate,
            rentalEquipmentData.UKData4.SubTotal,
            rentalEquipmentData.UKData4.Markup,
            rentalEquipmentData.UKData4.Total]);
        break;
      case 'US':
        expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(1)).toEqual([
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
          expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(2)).toEqual([
            rentalEquipmentData.USData4.Description,
            rentalEquipmentData.USData4.Quantity,
            rentalEquipmentData.USData4.Duration,
            rentalEquipmentData.USData4.RateType,
            rentalEquipmentData.USData4.Rate,
            rentalEquipmentData.USData4.SubTotal,
            rentalEquipmentData.USData4.Tax,
            rentalEquipmentData.USData4.Overhead,
            rentalEquipmentData.USData4.Markup,
            rentalEquipmentData.USData4.Total]);
    }
  })

  it('Test02 ensure that initial equipment cost is correct when equipments are deleted', async () => {
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost(GridColumns.SubTotal))
  })

  it('Test03 ensure that total equipment cost is correct when equipments are deleted', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost(GridColumns.Total));
  })

  it('Test04 ensure that project total is correct when equipments are deleted', async () => {
    const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.calculateProjectTotal(totalCost, projectTotal));
  })

  it('Test05 ensure that new grid with deleted items is saved ', async () => {
    await navigateToSummaryPage();
    await navigateToCloseoutPage();
    await closeoutPage.clickRentalEquipmentTab();
    expect(await closeoutRentalEquipmentPage.grid.getNumberOfAllDataRows()).toEqual(2);
  })
})