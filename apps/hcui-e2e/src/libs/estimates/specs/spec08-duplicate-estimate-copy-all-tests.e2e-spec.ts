import { deleteEstimate, createNewEstimate } from '../utils/create-view-delete-estimates-helper.util'
import { login } from '../../authenticate/utils/login-helper.util';
import { browser } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage } from "../../common/utils/navigation-helper.util";
import { commonTakeoffTestData } from "../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../search/utils/search-helper.util";
import { addSystem, assignSheduleListToSystem } from "../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../systems/pages/systems.page";
import { addTakeoffItem } from "../../ticksheet/utils/upload-takeoff-item-helper.util";
import { CloseoutPage } from '../../closeout/pages/closeout.page';
import { CloseoutLaborPage } from '../../closeout/labor/pages/closeout-labor.page';
import { CloseoutDirectLaborPage } from '../../closeout/labor/direct-labor/pages/closeout-direct-labor.page';
import { RateTables } from '../../closeout/labor/direct-labor/pages/closeout-direct-labor.page';
import { addNewScheduleItem } from '../../estimate-setup/schedule-items/utils/add-edit-delete-schedule-item.util';
import { EstimateSetupPage } from '../../estimate-setup/pages/estimate-setup.page';
import { CloseoutDirectLaborCalculatedCrewRatePage, USGridColumns } from '../../closeout/labor/direct-labor/calculated-crew-rate/pages/closeout-direct-labor-calculated-crew-rate.page';
import { calculatedCrewRateData } from '../../closeout/labor/direct-labor/calculated-crew-rate/test-data/calculated-crew-rate-grid-data';
import { CloseoutDirectLaborAverageCrewRatePage } from '../../closeout/labor/direct-labor/average-crew-rate/pages/closeout-direct-labor-average-crew-rate.page';
import { indirectLaborData } from '../../closeout/labor/indirect-labor/test-data/indirect-labor-grid-data';
import { CloseoutIndirectLaborPage } from '../../closeout/pages/closeout-indirect-labor.page';
import { addLabor } from '../../closeout/labor/utils/add-labor-helper';

describe('Spec08 - Duplicate estimate - copy all tests', () => {
    const estimateSetUpPage = new EstimateSetupPage();
    const systemsPage = new SystemsPage();
    const closeoutPage = new CloseoutPage();
    const closeoutLaborPage = new CloseoutLaborPage();
    const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
    const closeoutDirectLaborAverageCrewRatePage = new CloseoutDirectLaborAverageCrewRatePage();
    const closeoutDirectLaborCalculatedCrewRatePage = new CloseoutDirectLaborCalculatedCrewRatePage();
    const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
    const estimateName = generateUniqueName('DuplicateEstimateCopyAllTests');

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToSystemsPage();
                await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);
                await addItemsToPicklist([commonTakeoffTestData.searchData.picklistitem], [commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
                break;
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await estimateSetUpPage.clickScheduleItemsLink();
                await addNewScheduleItem(0, ['Item0', 'Description0', 'Pipe', '450.000', '330.00', 'Count based']);
                await estimateSetUpPage.clickSystemsLink();
                await addSystem('Chilled Water (Return)');
                await assignSheduleListToSystem('Chilled Water (Return)', 'Pipe', true);
                await systemsPage.clickBeginTakeoffButton();
                await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
                await navigateToCloseoutPage();
                break;
        }
        await addLabor();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 should copy systems when an estimate is duplicated', async () => {

    });


})