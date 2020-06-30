import { generateUniqueName } from "../../common/utils/name-helper.util";
import { CloseoutPage } from "../pages/closeout.page";
import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../common/utils/navigation-helper.util";
import { rentalEquipmentData } from "../test-data/closeoutRentalEquipmentGrid-data";
import { browser } from "protractor";
import { CloseoutRentalEquipmentPage } from "../pages/closeout-rental-equipment.page";

describe('Spec02 - edit rental equipment tests- region '+browser.params.login.region, () => {
  const estimateName = generateUniqueName('EditRentalEquipmentTests');
  const closeoutPage = new CloseoutPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await navigateToCloseoutPage();
        await closeoutPage.clickRentalEquipmentTab();
        await closeoutRentalEquipmentPage.grid.deleteMultipleRows([0, 1]);
        await closeoutRentalEquipmentPage.grid.addMultipleRows(3, [rentalEquipmentData.input.UKData[1], rentalEquipmentData.input.UKData[2], rentalEquipmentData.input.UKData[3]]);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToCloseoutPage();
        await closeoutPage.clickRentalEquipmentTab();
        await closeoutRentalEquipmentPage.grid.deleteMultipleRows([0, 1]);
        await closeoutRentalEquipmentPage.grid.addMultipleRows(3, [rentalEquipmentData.input.USData[1], rentalEquipmentData.input.USData[2], rentalEquipmentData.input.USData[3]]);
        break;
    }
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that sub-total calculation is correct when quantity is changed', async () => {
    await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["Quantity"], '4');
    await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(0, closeoutRentalEquipmentPage.grid.columns["Quantity"]);
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["SubTotal"])).toEqual(await closeoutRentalEquipmentPage.grid.calculateSubTotal(0));
  })

  it('Test02 ensure that total calculation is correct when quantity is changed', async () => {
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["Total"])).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(0));
  })

  it('Test03 ensure that total equipment cost is correct when quantity is changed', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalCost());
  })

  it('Test04 ensure that sub-total calculation is correct when rental length is changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["Duration"], '4');
        await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(0, closeoutRentalEquipmentPage.grid.columns["Duration"]);
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["RentalLength"], '4');
        await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(0, closeoutRentalEquipmentPage.grid.columns["RentalLength"]);
        break;
    }

    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["SubTotal"])).toEqual(await closeoutRentalEquipmentPage.grid.calculateSubTotal(0));
  })

  it('Test05 ensure that total calculation is correct when rental length is changed', async () => {
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["Total"])).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(0));
  })

  it('Test06 ensure that total equipment cost is correct when rental length is changed', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalCost());
  })

  it('Test07 ensure that sub-total calculation is correct when rental rate is changed', async () => {
    await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["RentalRate"], '3000.00');
    await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(0, closeoutRentalEquipmentPage.grid.columns["RentalRate"]);

    const expectedSubTotal = await closeoutRentalEquipmentPage.grid.calculateSubTotal(0);
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["SubTotal"])).toEqual(expectedSubTotal);
  })

  it('Test08 ensure that total calculation is correct when rental rate is changed', async () => {
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["Total"])).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(0));
  })

  it('Test09 ensure that total equipment cost is correct when rental rate is changed', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalCost());
  })

  it('Test10 ensure that total calculation is correct when tax is changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["Tax"], '4');
        await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(0, closeoutRentalEquipmentPage.grid.columns["Tax"]);
        expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["Total"])).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(0));
        break;
    }
  })

  it('Test11 ensure that total equipment cost is correct when tax is changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        break;
      case 'US':
        expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$' + await closeoutRentalEquipmentPage.grid.calculateTotalCost());
        break;
    }
  })

  it('Test12 ensure that total calculation is correct when overhead is changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        break;
      case 'US':
        await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["Overhead"], '6.00');
        await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(0, closeoutRentalEquipmentPage.grid.columns["Overhead"]);
        expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["Total"])).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(0));
        break;
    }
  })

  it('Test13 ensure that total equipment cost is correct when overhead is changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        break;
      case 'US':
        expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual('$' + await closeoutRentalEquipmentPage.grid.calculateTotalCost());
        break;
    }
  })

  it('Test14 ensure that total calculation is correct when markup is changed', async () => {
    await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["Markup"], '5.00');
    await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(0, closeoutRentalEquipmentPage.grid.columns["Markup"]);
    expect(await closeoutRentalEquipmentPage.grid.getValueInGridCell(0, closeoutRentalEquipmentPage.grid.columns["Total"])).toEqual(await closeoutRentalEquipmentPage.grid.calculateTotal(0));
  })

  it('Test15 ensure that total equipment cost is correct when markup is changed', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toEqual(browser.params.login.currency + await closeoutRentalEquipmentPage.grid.calculateTotalCost());
  })
})