import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { CloseoutGeneralExpensesPage, GridColumns } from "../pages/closeout-general-expenses.page";
import { generalExpensesData } from "../test-data/general-expenses-grid-data";

describe('Spec01 - add general expenses tests - region '+browser.params.login.region, () => {
  const estimateName = generateUniqueName('AddGeneralExpensesTests');
  const closeoutPage = new CloseoutPage();
  const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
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
    await closeoutPage.clickGeneralExpensesTab();
    projectTotal = await closeoutGeneralExpensesPage.getProjectTotal();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that two general expenses are added by default', async () => {
    expect(await closeoutGeneralExpensesPage.grid.getNumberOfAllDataRows()).toEqual(2);
  })

  it('Test02 ensure that project total is zero by default before adding any expenses', async () => {
    const totalCost = await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost();
    expect(await closeoutGeneralExpensesPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.calculateProjectTotal(totalCost, projectTotal));
  })

  it('Test03 ensure that new row added is saved correctly and subtotal and total are correct', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.UKData3.Description,
          generalExpensesData.UKData3.Quantity,
          generalExpensesData.UKData3.Cost,
          generalExpensesData.UKData3.Markup);
        expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(3)).toEqual([
          generalExpensesData.UKData3.Description,
          generalExpensesData.UKData3.Quantity,
          generalExpensesData.UKData3.Cost,
          generalExpensesData.UKData3.SubTotal,
          generalExpensesData.UKData3.Markup,
          generalExpensesData.UKData3.Total]);
        break;
      case 'US':
        await closeoutGeneralExpensesPage.grid.addNewRow(generalExpensesData.USData3.Description,
          generalExpensesData.USData3.Quantity,
          generalExpensesData.USData3.Cost,
          generalExpensesData.USData3.Tax,
          generalExpensesData.USData3.Overhead,
          generalExpensesData.USData3.Markup);
        expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(3)).toEqual([
          generalExpensesData.USData3.Description,
          generalExpensesData.USData3.Quantity,
          generalExpensesData.USData3.Cost,
          generalExpensesData.USData3.SubTotal,
          generalExpensesData.USData3.Tax,
          generalExpensesData.USData3.Overhead,
          generalExpensesData.USData3.Markup,
          generalExpensesData.USData3.Total]);
        break;
    }
  })

  it('Test04 ensure that general expenses initial cost is correct when new row is added', async () => {
    expect(await closeoutGeneralExpensesPage.getGeneralExpensesInitialCost()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.grid.calculateGeneralExpensesInitialCost(GridColumns.SubTotal));
  })

  it('Test05 ensure that total general expenses cost is correct when new row is added', async () => {
    expect(await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.grid.calculateTotalGeneralExpensesCost(GridColumns.Total));
  })

  it('Test06 ensure that project total is correct when new row is added', async () => {
    const totalCost = await closeoutGeneralExpensesPage.getTotalGeneralExpensesCost();
    expect(await closeoutGeneralExpensesPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutGeneralExpensesPage.calculateProjectTotal(totalCost, projectTotal));
  })
})