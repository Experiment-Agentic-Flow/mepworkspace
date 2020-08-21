import { browser } from "protractor";
import { CloseoutIndirectLaborPage, IndirectLaborGridColumns, IndirectLaborUKGridColumns, IndirectLaborUSGridColumns } from "../pages/closeout-indirect-labor.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../../pages/closeout.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../estimates/pages/create-estimate-pop-up.page";
import { login } from "../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { navigateToCloseoutPage } from "../../../../common/utils/navigation-helper.util";
import { indirectLaborData } from "../test-data/indirect-labor-grid-data";

describe('Spec02 - edit indirect labor tests- region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('EditIndirectLaborTests');
    const closeoutPage = new CloseoutPage();
    const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
    let projectTotal = '';
    let laborHoursTotal;

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToCloseoutPage();
                await closeoutPage.clickIndirectLaborStartButton();
                projectTotal = await closeoutIndirectLaborPage.getProjectTotal();
                laborHoursTotal = await closeoutIndirectLaborPage.getTotalLaborHours();
                await closeoutIndirectLaborPage.grid.addNewRow(indirectLaborData.UKData4.Description,
                    indirectLaborData.UKData4.Hours,
                    indirectLaborData.UKData4.Cost);
                await closeoutIndirectLaborPage.grid.addNewRow(indirectLaborData.UKData5.Description,
                    indirectLaborData.UKData5.Hours,
                    indirectLaborData.UKData5.Cost);
                break;
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await navigateToCloseoutPage();
                await closeoutPage.clickIndirectLaborStartButton();
                projectTotal = await closeoutIndirectLaborPage.getProjectTotal();
                laborHoursTotal = await closeoutIndirectLaborPage.getTotalLaborHours();
                await closeoutIndirectLaborPage.grid.addNewRow(indirectLaborData.USData4.Description,
                    indirectLaborData.USData4.Hours,
                    indirectLaborData.USData4.Cost,
                    indirectLaborData.USData4.Burden,
                    indirectLaborData.USData4.Fringe);
                await closeoutIndirectLaborPage.grid.addNewRow(indirectLaborData.USData5.Description,
                    indirectLaborData.USData5.Hours,
                    indirectLaborData.USData5.Cost,
                    indirectLaborData.USData5.Burden,
                    indirectLaborData.USData5.Fringe);
                break;
        }
        done();
    });

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that project total is correct before get into editing a row', async () => {
        switch (browser.params.login.region) {
          case 'UK':
            expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '1,353.36');
            break;
          case 'US':
            expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '5,688.20');
            break;
        }
      })
    
    it('Test02 ensure that total is correct when hours and cost are changed', async () => {
        await closeoutIndirectLaborPage.grid.enterNewVaueInMultipleGridCells(4,
            [IndirectLaborGridColumns.Hours, IndirectLaborGridColumns.Cost],
            ['16', '19.25']);

        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutIndirectLaborPage.grid.getValueInGridCell(4, IndirectLaborGridColumns.Total)).toEqual('308.00');
                break;
            case 'US':
                expect(await closeoutIndirectLaborPage.grid.getValueInGridCell(4, IndirectLaborUSGridColumns.HourlyCost)).toEqual('25.14');
                expect(await closeoutIndirectLaborPage.grid.getValueInGridCell(4, IndirectLaborGridColumns.Total)).toEqual('402.24');
                break;
        }
    });

    it('Test03 ensure that Total Indirect Labor Hours is correct when hours and cost are changed', async () => {
        expect(await closeoutIndirectLaborPage.getTotalIndirectLaborHours()).toEqual(await closeoutIndirectLaborPage.grid.calculateTotalIndirectLaborHours());
    });

    it('Test04 ensure that Total Indirect Labor Cost is correct when hours and cost are changed', async () => {
        expect(await closeoutIndirectLaborPage.getTotalIndirectLaborCost()).toEqual(browser.params.login.currency + await closeoutIndirectLaborPage.grid.calculateTotalIndirectLaborCost(IndirectLaborGridColumns.Total));
    });

    it('Test05 ensure that Project Total is correct when hours and cost are changed', async () => {
        const totalCost = await closeoutIndirectLaborPage.getTotalIndirectLaborCost();
        expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutIndirectLaborPage.calculateProjectTotal(totalCost, projectTotal));
    });

    it('Test06 ensure that Total Labor Hours is correct when hours and cost are changed', async () => {
        const totalLabor = await closeoutIndirectLaborPage.getTotalIndirectLaborHours();
        expect(await closeoutIndirectLaborPage.getTotalIndirectLaborHours()).toEqual(await closeoutIndirectLaborPage.grid.calculateTotalLaborHours(totalLabor, laborHoursTotal));
    });

    it('Test07 ensure that total is correct when burden and fringe are changed', async () => {
        switch (browser.params.login.region) {
            case 'US':
                await closeoutIndirectLaborPage.grid.enterNewVaueInMultipleGridCells(4,
                    [IndirectLaborUSGridColumns.Burden, IndirectLaborUSGridColumns.Fringe],
                    ['3.25', '3.66']);
                expect(await closeoutIndirectLaborPage.grid.getValueInGridCell(4, IndirectLaborUSGridColumns.HourlyCost)).toEqual('23.54');
                expect(await closeoutIndirectLaborPage.grid.getValueInGridCell(4, IndirectLaborGridColumns.Total)).toEqual('376.64');
        }
    });

    it('Test08 ensure that Total Indirect Labor Hours is correct when burden and fringe are changed', async () => {
        expect(await closeoutIndirectLaborPage.getTotalIndirectLaborHours()).toEqual(await closeoutIndirectLaborPage.grid.calculateTotalIndirectLaborHours());
    });

    it('Test09 ensure that Total Indirect Labor Cost is correct when burden and fringe are changed', async () => {
        expect(await closeoutIndirectLaborPage.getTotalIndirectLaborCost()).toEqual(browser.params.login.currency + await closeoutIndirectLaborPage.grid.calculateTotalIndirectLaborCost(IndirectLaborGridColumns.Total));
    });

    it('Test10 ensure that Project Total is correct when burden and fringe are changed', async () => {
        const totalCost = await closeoutIndirectLaborPage.getTotalIndirectLaborCost();
        expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutIndirectLaborPage.calculateProjectTotal(totalCost, projectTotal));
    });

    it('Test11 ensure that Total Labor Hours is correct when burden and fringe are changed', async () => {
        const totalLabor = await closeoutIndirectLaborPage.getTotalIndirectLaborHours();
        expect(await closeoutIndirectLaborPage.getTotalIndirectLaborHours()).toEqual(await closeoutIndirectLaborPage.grid.calculateTotalLaborHours(totalLabor, laborHoursTotal));
    });
})