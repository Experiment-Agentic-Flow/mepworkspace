import { generateUniqueName } from "../../common/utils/name-helper.util";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { EstimateSetupPage } from "../../estimate-setup/pages/estimate-setup.page";
import { addSystems } from "../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../systems/pages/systems.page";
import { navigateToTicksheetPage } from "../../common/utils/navigation-helper.util";
import { AddTakeoffPage } from "../../takeoff-ticksheet/pages/add-takeoff.page";

describe('Spec01 - Verify when size is not selected in Ticksheet', () => {
    const estimateName = generateUniqueName('alert when size is not selected e2e');
    const ticksheetPage = new TicksheetPage();
    const addTakeoffPage = new AddTakeoffPage();
    const estimateSetupPage = new EstimateSetupPage();
    const systemsPage = new SystemsPage();

    beforeAll(async (done) => {
        await login();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await estimateSetupPage.clickSystemsLink();
        await addSystems(['Chilled Water (Return)']);
        await systemsPage.clickBeginTakeoffButton();
        done();
    });

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 Should an alert appear when size is not selected', async () => {
        await navigateToTicksheetPage();
        await ticksheetPage.clickStartTakeoffButton();
        await ticksheetPage.selectTakeoffListItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)');
        await ticksheetPage.selectItem('Type L Hard Copper Tube PE');
        await ticksheetPage.clickQuantityTab();
        expect(await addTakeoffPage.getTooltipText()).toContain('Please enter a size');
    });
}); 