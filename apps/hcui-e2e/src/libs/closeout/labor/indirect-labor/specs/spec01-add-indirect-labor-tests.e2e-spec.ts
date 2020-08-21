import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../../pages/closeout.page";
import { login } from "../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutIndirectLaborPage, IndirectLaborGridColumns } from "../pages/closeout-indirect-labor.page";
import { indirectLaborData } from "../test-data/indirect-labor-grid-data";

describe('Spec01 - add indirect labor tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('AddIndirectLaborTests');
    const closeoutPage = new CloseoutPage();
    const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
    let projectTotal;
    let laborHoursTotal;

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
        await closeoutPage.clickIndirectLaborStartButton();
        projectTotal = await closeoutIndirectLaborPage.getProjectTotal();
        laborHoursTotal = await closeoutIndirectLaborPage.getTotalLaborHours();
        done();
    });

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that three indirect labor are added by default', async () => {
        expect(await closeoutIndirectLaborPage.grid.getNumberOfAllDataRows()).toEqual(3);
    });

    it('Test02 ensure that project total is zero by default before adding any indirect labor', async () => {
        expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
    });

    it('Test03 ensure default description and values for indirect labor', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(1)).toEqual([
                    indirectLaborData.UKData1.Description,
                    indirectLaborData.UKData1.Hours,
                    indirectLaborData.UKData1.Cost,
                    indirectLaborData.UKData1.Total]);
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(2)).toEqual([
                    indirectLaborData.UKData2.Description,
                    indirectLaborData.UKData2.Hours,
                    indirectLaborData.UKData2.Cost,
                    indirectLaborData.UKData2.Total]);
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(3)).toEqual([
                    indirectLaborData.UKData3.Description,
                    indirectLaborData.UKData3.Hours,
                    indirectLaborData.UKData3.Cost,
                    indirectLaborData.UKData3.Total]);
                break;
            case 'US':
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(1)).toEqual([
                    indirectLaborData.USData1.Description,
                    indirectLaborData.USData1.Hours,
                    indirectLaborData.USData1.Cost,
                    indirectLaborData.USData1.Burden,
                    indirectLaborData.USData1.Fringe,
                    indirectLaborData.USData1.HourlyCost,
                    indirectLaborData.USData1.Total]);
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(2)).toEqual([
                    indirectLaborData.USData2.Description,
                    indirectLaborData.USData2.Hours,
                    indirectLaborData.USData2.Cost,
                    indirectLaborData.USData2.Burden,
                    indirectLaborData.USData2.Fringe,
                    indirectLaborData.USData2.HourlyCost,
                    indirectLaborData.USData2.Total]);
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(3)).toEqual([
                    indirectLaborData.USData3.Description,
                    indirectLaborData.USData3.Hours,
                    indirectLaborData.USData3.Cost,
                    indirectLaborData.USData3.Burden,
                    indirectLaborData.USData3.Fringe,
                    indirectLaborData.USData3.HourlyCost,
                    indirectLaborData.USData3.Total]);
                break;
        }
    });

    it('Test04 ensure that new row added is saved correctly and total are correct', async () => {
      switch (browser.params.login.region) {
        case 'UK':
          await closeoutIndirectLaborPage.grid.addNewRow(indirectLaborData.UKData4.Description,
              indirectLaborData.UKData4.Hours,
              indirectLaborData.UKData4.Cost);
          expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(4)).toEqual([
              indirectLaborData.UKData4.Description,
              indirectLaborData.UKData4.Hours,
              indirectLaborData.UKData4.Cost,
              indirectLaborData.UKData4.Total]);
          break;
        case 'US':
          await closeoutIndirectLaborPage.grid.addNewRow(indirectLaborData.USData4.Description,
              indirectLaborData.USData4.Hours,
              indirectLaborData.USData4.Cost,
              indirectLaborData.USData4.Burden,
              indirectLaborData.USData4.Fringe);
          expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(4)).toEqual([
              indirectLaborData.USData4.Description,
              indirectLaborData.USData4.Hours,
              indirectLaborData.USData4.Cost,
              indirectLaborData.USData4.Burden,
              indirectLaborData.USData4.Fringe,
              indirectLaborData.USData4.HourlyCost,
              indirectLaborData.USData4.Total]);
          break;
      }
    });

    it('Test05 ensure that Total Indirect Labor Hours is correct when new row is added', async () => {
      expect(await closeoutIndirectLaborPage.getTotalIndirectLaborHours()).toEqual(await closeoutIndirectLaborPage.grid.calculateTotalIndirectLaborHours());
    });
  
    it('Test06 ensure that Total Indirect Labor Cost is correct when new row is added', async () => {
      expect(await closeoutIndirectLaborPage.getTotalIndirectLaborCost()).toEqual(browser.params.login.currency + await closeoutIndirectLaborPage.grid.calculateTotalIndirectLaborCost(IndirectLaborGridColumns.Total));
    });
  
    it('Test07 ensure that Project Total is correct when new row is added', async () => {
      const totalCost = await closeoutIndirectLaborPage.getTotalIndirectLaborCost();
      expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutIndirectLaborPage.calculateProjectTotal(totalCost, projectTotal));
    });

    it('Test08 ensure that Total Labor Hours is correct when new row is added', async () => {
        const totalLabor = await closeoutIndirectLaborPage.getTotalIndirectLaborHours();
        expect(await closeoutIndirectLaborPage.getTotalIndirectLaborHours()).toEqual(await closeoutIndirectLaborPage.grid.calculateTotalLaborHours(totalLabor,laborHoursTotal));
    });

})