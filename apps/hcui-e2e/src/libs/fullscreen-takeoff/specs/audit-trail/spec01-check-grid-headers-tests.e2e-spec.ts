import { HoneycombIndexPage } from "../../../../app/pages/honeycomb-index.page";
import { browser } from "protractor"
import { login } from "../../../authenticate/utils/login-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util"
import { navigateToFullscreenTakeoffPage } from "../../../common/utils/navigation-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { FullscreenTakeoff } from "../../pages/fullscreen-takeoff.page";
import { fullscreenTakeoffData } from "../../test-data/fullscreen-takeoff-test-data";
import { CompanysettingsPage } from "../../../company-settings/pages/company-settings.page";

describe('Make search and retain keyword - ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName("CheckGrigHeaderColumns");
    const fullscreenTakeoff = new FullscreenTakeoff();
    const honeycombIndexPage = new HoneycombIndexPage();
    const companysettingsPage = new CompanysettingsPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case "US":
                await honeycombIndexPage.clickSettingsCog();
                await honeycombIndexPage.clickCompanySettingsMenuLink();
                await companysettingsPage.selectIndusrty(browser.params.login.industry);
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await navigateToFullscreenTakeoffPage();
                await fullscreenTakeoff.clickAuditTrailIcon();
                break;
            case "UK":
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToFullscreenTakeoffPage();
                await fullscreenTakeoff.clickAuditTrailIcon();
                break;
            case "CH":
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToFullscreenTakeoffPage();
                await fullscreenTakeoff.clickAuditTrailIcon();
                break;
        }
        done();
    });

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that correct column headings are displayed in audit trail grid', async () => {
        switch (browser.params.login.region) {
            case "US":
                expect(await fullscreenTakeoff.getAllValuesForATakeoffItem(0)).toEqual([
                    fullscreenTakeoffData.AuditTrailGridUS.catalogNumber,
                    fullscreenTakeoffData.AuditTrailGridUS.itemDescription,
                    fullscreenTakeoffData.AuditTrailGridUS.size,
                    fullscreenTakeoffData.AuditTrailGridUS.quantity,
                    fullscreenTakeoffData.AuditTrailGridUS.price,
                    fullscreenTakeoffData.AuditTrailGridUS.discountMultiplier,
                    fullscreenTakeoffData.AuditTrailGridUS.netPrice,
                    fullscreenTakeoffData.AuditTrailGridUS.labor,
                    fullscreenTakeoffData.AuditTrailGridUS.priceLaborUnit,
                    fullscreenTakeoffData.AuditTrailGridUS.totalPrice,
                    fullscreenTakeoffData.AuditTrailGridUS.totalLabor]);
                break;

            case "UK":
                expect(await fullscreenTakeoff.getAllValuesForATakeoffItem(0)).toEqual([
                    fullscreenTakeoffData.AuditTrailGridUK.catalogNumber,
                    fullscreenTakeoffData.AuditTrailGridUK.itemDescription,
                    fullscreenTakeoffData.AuditTrailGridUK.size,
                    fullscreenTakeoffData.AuditTrailGridUK.quantity,
                    fullscreenTakeoffData.AuditTrailGridUK.price,
                    fullscreenTakeoffData.AuditTrailGridUK.discountMultiplier,
                    fullscreenTakeoffData.AuditTrailGridUK.netPrice,
                    fullscreenTakeoffData.AuditTrailGridUK.labor,
                    fullscreenTakeoffData.AuditTrailGridUK.priceLaborUnit,
                    fullscreenTakeoffData.AuditTrailGridUK.totalPrice,
                    fullscreenTakeoffData.AuditTrailGridUK.totalLabor]);
                break;

            case "CH":
                expect(await fullscreenTakeoff.getAllValuesForATakeoffItem(0)).toEqual([
                    fullscreenTakeoffData.AuditTrailGridCH.catalogNumber,
                    fullscreenTakeoffData.AuditTrailGridCH.itemDescription,
                    fullscreenTakeoffData.AuditTrailGridCH.quantity,
                    fullscreenTakeoffData.AuditTrailGridCH.price,
                    fullscreenTakeoffData.AuditTrailGridCH.discountMultiplier,
                    fullscreenTakeoffData.AuditTrailGridCH.netPrice,
                    fullscreenTakeoffData.AuditTrailGridCH.labor,
                    fullscreenTakeoffData.AuditTrailGridCH.priceLaborUnit,
                    fullscreenTakeoffData.AuditTrailGridCH.totalPrice,
                    fullscreenTakeoffData.AuditTrailGridCH.totalLabor]);
                break;
        }
    });

});