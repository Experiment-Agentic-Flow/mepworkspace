import { browser } from "protractor";
import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns, RentalEquipmentUKGridColumns, RentalEquipmentUSGridColumns } from "../pages/closeout-rental-equipment.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { rentalEquipmentData } from "../test-data/rental-rquipment-grid-data";

describe('Spec02 - edit rental equipment tests- region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('EditRentalEquipmentTests');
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
        break;
    }
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that project total is correct before get into editting an equipment', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + '10,142.58');
        break;
      case 'US':
        expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + '11,996.59');
        break;
    }
  })

  it('Test02 ensure that sub-total is correct when quantity, duration and rate are changed', async () => {
    await closeoutRentalEquipmentPage.grid.enterNewVaueInMultipleGridCells(3,
      [RentalEquipmentGridColumns.Quantity, RentalEquipmentGridColumns.Duration, RentalEquipmentGridColumns.RentalRate],
      ['4', '4', '3000.00']);

    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(3, RentalEquipmentGridColumns.SubTotal)).toEqual('48,000.00');
  })

  it('Test03 ensure that total is correct when quantity, duration and rate are changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(3, RentalEquipmentGridColumns.Total)).toEqual('50,640.00');
        break;
      case 'US':
        expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(3, RentalEquipmentGridColumns.Total)).toEqual('59,481.00');
        break;
    }
  })

  it('Test04 ensure that initial cost is correct when quantity, duration and rate are changed', async () => {
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost(RentalEquipmentGridColumns.SubTotal))
  })

  it('Test05 ensure that total equipment cost is correct when quantity, duration and rate are changed', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost(RentalEquipmentGridColumns.Total));
  })

  it('Test06 ensure that project total is correct when quantity, duration and rate are changed', async () => {
    const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.calculateProjectTotal(totalCost, projectTotal));
  })

  it('Test07 ensure that total is correct when tax, overhead and marrkup are changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(3, RentalEquipmentUKGridColumns.Markup, '6.00');
        await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(3, RentalEquipmentUKGridColumns.Markup);
        expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(3, RentalEquipmentGridColumns.Total)).toEqual('50,880.00');
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.enterNewVaueInMultipleGridCells(3,
          [RentalEquipmentUSGridColumns.Tax, RentalEquipmentUSGridColumns.Overhead, RentalEquipmentUSGridColumns.Markup],
          ['2.50', '6.00', '5.00']);
        expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(3, RentalEquipmentGridColumns.Total)).toEqual('54,759.60');
    }
  })
  
  it('Test08 ensure that initial cost is correct when tax, overhead and markup are changed', async () => {
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost(RentalEquipmentGridColumns.SubTotal))
  })

  it('Test09 ensure that total equipment cost is correct when tax, overhead and markup are changed', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost(RentalEquipmentGridColumns.Total));
  })

  it('Test10 ensure that project total is correct when tax, overhead and markup are changed', async () => {
    const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.calculateProjectTotal(totalCost, projectTotal));
  })
})