import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { CloseoutGeneralExpensesPage, GEGridColumns, GEUKGridColumns, GEUSGridColumns } from "../pages/closeout-general-expenses.page";
import { generalExpensesData } from "../test-data/general-expenses-grid-data";

describe('Spec02 - edit general expenses tests- region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('EditGeneralExpensesTests');
  const closeoutPage = new CloseoutPage();
  const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
  let projectTotal = '';

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await navigateToCloseoutPage();
        await closeoutPage.clickGeneralExpensesTab();
        await browser.sleep(1000);
        projectTotal = await closeoutGeneralExpensesPage.getProjectTotal();
        await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.UKData3.Description,
          generalExpensesData.UKData3.Quantity,
          generalExpensesData.UKData3.Cost,
          generalExpensesData.UKData3.Markup);
        await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.UKData4.Description,
          generalExpensesData.UKData4.Quantity,
          generalExpensesData.UKData4.Cost,
          generalExpensesData.UKData4.Markup);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToCloseoutPage();
        await closeoutPage.clickGeneralExpensesTab();
        await browser.sleep(1000);
        projectTotal = await closeoutGeneralExpensesPage.getProjectTotal();
        await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.USData3.Description,
          generalExpensesData.USData3.Quantity,
          generalExpensesData.USData3.Cost,
          generalExpensesData.USData3.Tax,
          generalExpensesData.USData3.Overhead,
          generalExpensesData.USData3.Markup);
        await browser.sleep(1000);
        await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.USData4.Description,
          generalExpensesData.USData4.Quantity,
          generalExpensesData.USData4.Cost,
          generalExpensesData.USData4.Tax,
          generalExpensesData.USData4.Overhead,
          generalExpensesData.USData4.Markup);
        break;
    }
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that project total is correct before get into editting an expense', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutGeneralExpensesPage.getProjectTotal()).toEqual(browser.params.login.currency + '6,100.00');
        break;
      case 'US':
        expect(await closeoutGeneralExpensesPage.getProjectTotal()).toEqual(browser.params.login.currency + '8,580.00');
        break;
    }
  })

  it('Test02 ensure that sub-total is correct when quantity and cost are changed', async () => {
    await closeoutGeneralExpensesPage.grid.enterNewVaueInMultipleGridCells(3,
      [GEGridColumns.Quantity, GEGridColumns.Cost],
      ['7', '700.00']);

    expect(await closeoutGeneralExpensesPage.grid.getValueInGridCell(3, GEGridColumns.SubTotal)).toEqual('4,900.00');
  })

  it('Test03 ensure that total is correct when quantity and cost are changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutGeneralExpensesPage.grid.getValueInGridCell(3, GEGridColumns.Total)).toEqual('6,370.00');
        break;
      case 'US':
        expect(await closeoutGeneralExpensesPage.grid.getValueInGridCell(3, GEGridColumns.Total)).toEqual('8,408.40');
        break;
    }
  })

  it('Test04 ensure that general expenses initial cost is correct when quantity and cost are changed', async () => {
    expect(await closeoutGeneralExpensesPage.getGeneralExpensesInitialCost()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.grid.calculateGeneralExpensesInitialCost(GEGridColumns.SubTotal))
  })

  it('Test05 ensure that total general expenses cost is correct when quantity and cost are changed', async () => {
    expect(await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.grid.calculateTotalGeneralExpensesCost(GEGridColumns.Total));
  })

  it('Test06 ensure that project total is correct when quantity, duration and rate are changed', async () => {
    const totalCost = await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost();
    expect(await closeoutGeneralExpensesPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.calculateProjectTotal(totalCost, projectTotal));
  })

  it('Test07 ensure that total is correct when tax, overhead and markup are changed', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        await closeoutGeneralExpensesPage.grid.enterNewValueInGridCell(3, GEUKGridColumns.Markup, '60.00');
        await closeoutGeneralExpensesPage.grid.acceptNewGridValueUsingEnterKey(3, GEUKGridColumns.Markup);
        expect(await closeoutGeneralExpensesPage.grid.getValueInGridCell(3, GEGridColumns.Total)).toEqual('7,840.00');
        break;
      case 'US':
        await closeoutGeneralExpensesPage.grid.enterNewVaueInMultipleGridCells(3,
          [GEUSGridColumns.Tax, GEUSGridColumns.Overhead, GEUSGridColumns.Markup],
          ['20.00', '30.00', '40.00']);
        expect(await closeoutGeneralExpensesPage.grid.getValueInGridCell(3, GEGridColumns.Total)).toEqual('10,701.60');
        break;
    }
  })
  
  it('Test08 ensure that general expenses initial cost is correct when tax, overhead and markup are changed', async () => {
    expect(await closeoutGeneralExpensesPage.getGeneralExpensesInitialCost()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.grid.calculateGeneralExpensesInitialCost(GEGridColumns.SubTotal))
  })

  it('Test09 ensure that total general expenses cost is correct when tax, overhead and markup are changed', async () => {
    expect(await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.grid.calculateTotalGeneralExpensesCost(GEGridColumns.Total));
  })

  it('Test10 ensure that project total is correct when tax, overhead and markup are changed', async () => {
    const totalCost = await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost();
    expect(await closeoutGeneralExpensesPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.calculateProjectTotal(totalCost, projectTotal));
  })
})