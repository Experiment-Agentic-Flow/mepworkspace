import { browser } from "protractor"
import { login } from "../../../authenticate/utils/login-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util"
import { navigateToFullscreenTakeoffPage, navigateToSummaryPage } from "../../../common/utils/navigation-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { FullscreenTakeoff } from "../../pages/fullscreen-takeoff.page";
import { fullscreenTakeoffData } from "../../test-data/fullscreen-takeoff-test-data";
import { searchItem } from "../../utils/fullscreen-takeoff.util";
import { CompanysettingsPage } from "../../../company-settings/pages/company-settings.page";
import { HoneycombIndexPage } from "../../../../../src/app/pages/honeycomb-index.page";

describe('Spec01 - Make search and retain keyword - ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName("RetainKeyword");
    const fullscreenTakeoff = new FullscreenTakeoff();
    const honeycombIndexPage = new HoneycombIndexPage();
    const companysettingsPage = new CompanysettingsPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case "UK":
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                break;
            case "CH":
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                break;
            case "US":
                await honeycombIndexPage.clickSettingsCog();
                await honeycombIndexPage.clickCompanySettingsMenuLink();
                await companysettingsPage.selectIndusrty(browser.params.login.industry);
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                break;
        }
        done();
    });

    beforeEach(async (done) => {
        await navigateToFullscreenTakeoffPage();
        done();
    });

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 01 ensure that keyword search it is retained when switching to another icon', async () => {
        await searchItem(fullscreenTakeoffData.FullscrenTakeoffData1.searchKey);
        await fullscreenTakeoff.clickAuditTrailIcon();
        await fullscreenTakeoff.clickSearchIcon();
        expect(await fullscreenTakeoff.getSearchInputText()).toContain(fullscreenTakeoffData.FullscrenTakeoffData1.searchKey);
    });

    it('Test 02 ensure that keyword search it is not retained when switching to another screen (outside of fullscren takeoff)', async () => {
        await searchItem(fullscreenTakeoffData.FullscrenTakeoffData1.searchKey);
        await navigateToSummaryPage();
        await navigateToFullscreenTakeoffPage();
        await fullscreenTakeoff.clickSearchIcon();
        expect(await fullscreenTakeoff.getSearchInputText()).not.toContain(fullscreenTakeoffData.FullscrenTakeoffData1.searchKey);
    });
});