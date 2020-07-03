import { browser } from "protractor";
import { CloseoutRentalEquipmentPage, GridColumns, UKGridColumns, USGridColumns } from "../pages/closeout-rental-equipment.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { rentalEquipmentData } from "../test-data/rental-rquipment-grid-data";

describe('Spec02 - edit rental equipment tests- region '+browser.params.login.region, () => {
  const estimateName = generateUniqueName('EditRentalEquipmentTests');
  const closeoutPage = new CloseoutPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  let  projectTotal = '';

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await navigateToCloseoutPage();
        await closeoutPage.clickRentalEquipmentTab();
        projectTotal = await closeoutRentalEquipmentPage.getProjectTotal();
        await closeoutRentalEquipmentPage.grid.deleteMultipleRows([1,2]);
        await closeoutRentalEquipmentPage.grid.addMultipleRows(3, [rentalEquipmentData.UKData[2].input, rentalEquipmentData.UKData[3].input, rentalEquipmentData.UKData[4].input]);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToCloseoutPage();
        await closeoutPage.clickRentalEquipmentTab();
        projectTotal = await closeoutRentalEquipmentPage.getProjectTotal();
        await closeoutRentalEquipmentPage.grid.deleteMultipleRows([1,2]);
        await closeoutRentalEquipmentPage.grid.addMultipleRows(3, [rentalEquipmentData.USData[2].input, rentalEquipmentData.USData[3].input, rentalEquipmentData.USData[4].input]);
        break;
    }
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that sub-total, total, initial cost, total equipment cost and project total are correct when quantity is changed', async () => {
    await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(1, GridColumns.Quantity, '4');
    await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(1, GridColumns.Quantity);

    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(1, GridColumns.SubTotal)).toEqual(await closeoutRentalEquipmentPage.grid.calculateSubTotal(1));
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(1, GridColumns.Total)).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(1));
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost())
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost());
    const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateProjectTotal(totalCost, projectTotal));
  })

  it('Test02 ensure that sub-total, total, initial cost, total equipment cost and project total are correct when rental length is changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(1, UKGridColumns.Duration, '4');
        await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(1, UKGridColumns.Duration);
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(1, USGridColumns.RentalLength, '4');
        await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(1, USGridColumns.RentalLength);
        break;
    }

    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(1, GridColumns.SubTotal)).toEqual(await closeoutRentalEquipmentPage.grid.calculateSubTotal(1));
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(1, GridColumns.Total)).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(1));
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost())
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost());
    const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateProjectTotal(totalCost, projectTotal));
  })

  it('Test03 ensure that sub-total, total, initial cost, total equipment cost and project total are correct when rental rate is changed', async () => {
    await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(1, GridColumns.RentalRate, '3000.00');
    await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(1, GridColumns.RentalRate);

    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(1, GridColumns.SubTotal)).toEqual(await closeoutRentalEquipmentPage.grid.calculateSubTotal(1));
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(1, GridColumns.Total)).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(1));
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost());
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost());
    const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateProjectTotal(totalCost, projectTotal));
  })

  it('Test04 ensure that total, initial cost, total equipment cost and project total are correct when tax is changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(1, USGridColumns.Tax, '4');
        await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(1, USGridColumns.Tax);
        expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(1, GridColumns.Total)).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(1));
        expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost())
        expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost());
        const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
        expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateProjectTotal(totalCost, projectTotal));
        break;
    }
  })

  it('Test05 ensure that total, initial cost, total equipment cost and project total are correct when overhead is changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(1, USGridColumns.Overhead, '6.00');
        await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(1, USGridColumns.Overhead);

        expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(1, GridColumns.Total)).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(1));
        expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost())
        expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost());
        const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
        expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateProjectTotal(totalCost, projectTotal));
        break;
    }
  })

  it('Test06 ensure that total, initial cost, total equipment cost and project total are correct when markup is changed', async () => {
    await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(1, GridColumns.Markup, '5.00');
    await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(1, GridColumns.Markup);

    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(1, GridColumns.Total)).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(1));
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateEquipmentInitialCost())
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalEquipmentCost());
    const totalCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateProjectTotal(totalCost, projectTotal));
  })
})