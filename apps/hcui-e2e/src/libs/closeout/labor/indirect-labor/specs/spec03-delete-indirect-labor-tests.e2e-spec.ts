import { browser } from "protractor";
import { CloseoutIndirectLaborPage, IndirectLaborGridColumns, IndirectLaborUKGridColumns, IndirectLaborUSGridColumns } from "../pages/closeout-indirect-labor.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../../pages/closeout.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../estimates/pages/create-estimate-pop-up.page";
import { login } from "../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { navigateToCloseoutPage, navigateToSummaryPage } from "../../../../common/utils/navigation-helper.util";
import { indirectLaborData } from "../test-data/indirect-labor-grid-data";
import { addIndirectLabor } from "../utils/add-indirect-labor-helper.utils";
import { SecondaryNavigationPage } from "../../../../common/pages/secondary-navigation.page";

describe('Spec03 - delete indirect labor tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('DeleteIndirectLaborTests');
    const closeoutPage = new CloseoutPage();
    const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    let projectTotal = '';
    let laborHoursTotal;

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await secondaryNavigationPage.navigateToCloseoutIndirectLaborPage();
                projectTotal = await closeoutIndirectLaborPage.getProjectTotal();
                laborHoursTotal = await closeoutIndirectLaborPage.getTotalLaborHours();
                await addIndirectLabor(indirectLaborData.UKData4);
                await addIndirectLabor(indirectLaborData.UKData5);
                await addIndirectLabor(indirectLaborData.UKData6);
                break;
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await secondaryNavigationPage.navigateToCloseoutIndirectLaborPage();
                projectTotal = await closeoutIndirectLaborPage.getProjectTotal();
                laborHoursTotal = await closeoutIndirectLaborPage.getTotalLaborHours();
                await addIndirectLabor(indirectLaborData.USData4);
                await addIndirectLabor(indirectLaborData.USData5);
                await addIndirectLabor(indirectLaborData.USData6);
                break;
        }
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that correct rows are displayed when indirect labors are deleted', async () => {
        await closeoutIndirectLaborPage.grid.deleteRow(6);
        await closeoutIndirectLaborPage.grid.deleteRow(3);
        await closeoutIndirectLaborPage.grid.deleteRow(2);
        await closeoutIndirectLaborPage.grid.deleteRow(1);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(1)).toEqual([
                    indirectLaborData.UKData4.Description,
                    indirectLaborData.UKData4.Hours,
                    indirectLaborData.UKData4.Cost,
                    indirectLaborData.UKData4.Total]);
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(2)).toEqual([
                    indirectLaborData.UKData5.Description,
                    indirectLaborData.UKData5.Hours,
                    indirectLaborData.UKData5.Cost,
                    indirectLaborData.UKData5.Total]);
                break;
            case 'US':
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(1)).toEqual([
                    indirectLaborData.USData4.Description,
                    indirectLaborData.USData4.Hours,
                    indirectLaborData.USData4.Cost,
                    indirectLaborData.USData4.Burden,
                    indirectLaborData.USData4.Fringe,
                    indirectLaborData.USData4.HourlyCost,
                    indirectLaborData.USData4.Total]);
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(2)).toEqual([
                    indirectLaborData.USData5.Description,
                    indirectLaborData.USData5.Hours,
                    indirectLaborData.USData5.Cost,
                    indirectLaborData.USData5.Burden,
                    indirectLaborData.USData5.Fringe,
                    indirectLaborData.USData5.HourlyCost,
                    indirectLaborData.USData5.Total]);
        }
    });

    it('Test02 ensure that Total Indirect Labor Hours is correct when indirect labors are deleted', async () => {
        expect(await closeoutIndirectLaborPage.getTotalIndirectLaborHours()).toEqual(await closeoutIndirectLaborPage.grid.calculateTotalIndirectLaborHours());
    });

    it('Test03 ensure that Total Indirect Labor Cost is correct when indirect labors are deleted', async () => {
        expect(await closeoutIndirectLaborPage.getTotalIndirectLaborCost()).toEqual(browser.params.login.currency + await closeoutIndirectLaborPage.grid.calculateTotalIndirectLaborCost(IndirectLaborGridColumns.Total));
    });

    it('Test04 ensure that Project Total is correct when indirect labors are deleted', async () => {
        const totalCost = await closeoutIndirectLaborPage.getTotalIndirectLaborCost();
        expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + await closeoutIndirectLaborPage.calculateProjectTotal(totalCost, projectTotal));
    });

    it('Test05 ensure that Total Labor Hours is correct when indirect labors are deleted', async () => {
        const totalLabor = await closeoutIndirectLaborPage.getTotalIndirectLaborHours();
        expect(await closeoutIndirectLaborPage.getTotalIndirectLaborHours()).toEqual(await closeoutIndirectLaborPage.grid.calculateTotalLaborHours(totalLabor, laborHoursTotal));
    });

    it('Test06 ensure that new grid with deleted items is saved ', async () => {
        await navigateToSummaryPage();
        await secondaryNavigationPage.navigateToCloseoutIndirectLaborPage();
        expect(await closeoutIndirectLaborPage.grid.getNumberOfAllDataRows()).toEqual(2);
    });
})