import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { navigateToCloseoutPage, navigateToSummaryPage } from "../../../common/utils/navigation-helper.util";
import { generalExpensesData } from "../test-data/general-expenses-grid-data";
import { CloseoutGeneralExpensesPage, GEGridColumns } from "../pages/closeout-general-expenses.page";

describe('Spec03 - delete general expenses tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('DeleteGeneralExpensesTests');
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
        projectTotal = await closeoutGeneralExpensesPage.getProjectTotal();
        await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.UKData3.Description,
          generalExpensesData.UKData3.Quantity,
          generalExpensesData.UKData3.Cost,
          generalExpensesData.UKData3.Markup);
        await browser.sleep(1000);
        await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.UKData4.Description,
          generalExpensesData.UKData4.Quantity,
          generalExpensesData.UKData4.Cost,
          generalExpensesData.UKData4.Markup);

        await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.UKData5.Description,
          generalExpensesData.UKData5.Quantity,
          generalExpensesData.UKData5.Cost,
          generalExpensesData.UKData5.Markup);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToCloseoutPage();
        await closeoutPage.clickGeneralExpensesTab();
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
        await browser.sleep(1000);
        await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.USData5.Description,
          generalExpensesData.USData5.Quantity,
          generalExpensesData.USData5.Cost,
          generalExpensesData.USData5.Tax,
          generalExpensesData.USData5.Overhead,
          generalExpensesData.USData5.Markup);
        await browser.sleep(1000);
        break;
    }
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that correct rows are displayed when general expenses are deleted', async () => {
    await closeoutGeneralExpensesPage.grid.deleteRow(5);
    await closeoutGeneralExpensesPage.grid.deleteRow(2);
    await closeoutGeneralExpensesPage.grid.deleteRow(1);
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(1)).toEqual([
          generalExpensesData.UKData3.Description,
          generalExpensesData.UKData3.Quantity,
          generalExpensesData.UKData3.Cost,
          generalExpensesData.UKData3.SubTotal,
          generalExpensesData.UKData3.Markup,
          generalExpensesData.UKData3.Total]);
        expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(2)).toEqual([
          generalExpensesData.UKData4.Description,
          generalExpensesData.UKData4.Quantity,
          generalExpensesData.UKData4.Cost,
          generalExpensesData.UKData4.SubTotal,
          generalExpensesData.UKData4.Markup,
          generalExpensesData.UKData4.Total]);
        break;
      case 'US':
        expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(1)).toEqual([
          generalExpensesData.USData3.Description,
          generalExpensesData.USData3.Quantity,
          generalExpensesData.USData3.Cost,
          generalExpensesData.USData3.SubTotal,
          generalExpensesData.USData3.Tax,
          generalExpensesData.USData3.Overhead,
          generalExpensesData.USData3.Markup,
          generalExpensesData.USData3.Total]);
        expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(2)).toEqual([
          generalExpensesData.USData4.Description,
          generalExpensesData.USData4.Quantity,
          generalExpensesData.USData4.Cost,
          generalExpensesData.USData4.SubTotal,
          generalExpensesData.USData4.Tax,
          generalExpensesData.USData4.Overhead,
          generalExpensesData.USData4.Markup,
          generalExpensesData.USData4.Total]);
    }
  })

  it('Test02 ensure that general expenses initial cost is correct when general expenses are deleted', async () => {
    expect(await closeoutGeneralExpensesPage.getGeneralExpensesInitialCost()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.grid.calculateGeneralExpensesInitialCost(GEGridColumns.SubTotal))
  })

  it('Test03 ensure that total general expenses cost is correct when general expenses are deleted', async () => {
    expect(await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.grid.calculateTotalGeneralExpensesCost(GEGridColumns.Total));
  })

  it('Test04 ensure that project total is correct when general expenses are deleted', async () => {
    const totalCost = await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost();
    expect(await closeoutGeneralExpensesPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.calculateProjectTotal(totalCost, projectTotal));
  })

  it('Test05 ensure that new grid with deleted items is saved ', async () => {
    await navigateToSummaryPage();
    await navigateToCloseoutPage();
    await closeoutPage.clickGeneralExpensesTab();
    expect(await closeoutGeneralExpensesPage.grid.getNumberOfAllDataRows()).toEqual(2);
  })
})