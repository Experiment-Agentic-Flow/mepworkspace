import { browser, protractor } from "protractor";
import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns, RentalEquipmentUKGridColumns, RentalEquipmentUSGridColumns } from "../pages/closeout-rental-equipment.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { rentalEquipmentData } from "../test-data/rental-rquipment-grid-data";
import { addRentalEquipment } from "../utils/add-rental-equipment-helper.util";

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
        await addRentalEquipment(rentalEquipmentData.UKData3);
        await addRentalEquipment(rentalEquipmentData.UKData4);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToCloseoutPage();
        await closeoutPage.clickRentalEquipmentTab();
        projectTotal = await closeoutRentalEquipmentPage.getProjectTotal();
        await addRentalEquipment(rentalEquipmentData.USData3);
        await addRentalEquipment(rentalEquipmentData.USData4);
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
        await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(3, RentalEquipmentUKGridColumns.Markup, '6.00',protractor.Key.ENTER);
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