import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { navigateToCloseoutPage, navigateToSummaryPage } from "../../../common/utils/navigation-helper.util";
import { generalExpensesData } from "../test-data/general-expenses-grid-data";
import { CloseoutGeneralExpensesPage, GEGridColumns } from "../pages/closeout-general-expenses.page";
import { addGeneralExpenses } from "../utils/add-general-expenses-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";

describe('Spec03 - delete general expenses tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('DeleteGeneralExpensesTests');
  const closeoutPage = new CloseoutPage();
  const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  let projectTotal = '';

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await secondaryNavigationPage.navigateToCloseoutGeneralExpensesPage();
        projectTotal = await closeoutGeneralExpensesPage.getProjectTotal();
        await addGeneralExpenses(generalExpensesData.UKData3);
        await addGeneralExpenses(generalExpensesData.UKData4);
        await addGeneralExpenses(generalExpensesData.UKData5);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await secondaryNavigationPage.navigateToCloseoutGeneralExpensesPage();
        projectTotal = await closeoutGeneralExpensesPage.getProjectTotal();
        await addGeneralExpenses(generalExpensesData.USData3);
        await addGeneralExpenses(generalExpensesData.USData4);
        await addGeneralExpenses(generalExpensesData.USData5);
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
    await secondaryNavigationPage.navigateToCloseoutGeneralExpensesPage();
    expect(await closeoutGeneralExpensesPage.grid.getNumberOfAllDataRows()).toEqual(2);
  })
})