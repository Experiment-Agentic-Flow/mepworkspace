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
const browserLocale = browser.params.login.browserLocale;
const locale = fullscreenTakeoffData[browserLocale];

describe('Spec01 - Check grid header columns in audit trail for ' + browserLocale + ' browser language - ' + browser.params.login.region, () => {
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
                    locale.AuditTrailGridUK.catalogNumber,
                    locale.AuditTrailGridUK.itemDescription,
                    locale.AuditTrailGridUK.size,
                    locale.AuditTrailGridUK.quantity,
                    locale.AuditTrailGridUK.price,
                    locale.AuditTrailGridUK.discountMultiplier,
                    locale.AuditTrailGridUK.netPrice,
                    locale.AuditTrailGridUK.labor,
                    locale.AuditTrailGridUK.priceLaborUnit,
                    locale.AuditTrailGridUK.totalPrice,
                    locale.AuditTrailGridUK.totalLabor]);
                break;

            case "CH":
                expect(await fullscreenTakeoff.getAllValuesForATakeoffItem(0)).toEqual([
                    locale.AuditTrailGridCH.catalogNumber,
                    locale.AuditTrailGridCH.itemDescription,
                    locale.AuditTrailGridCH.quantity,
                    locale.AuditTrailGridCH.price,
                    locale.AuditTrailGridCH.discountMultiplier,
                    locale.AuditTrailGridCH.netPrice,
                    locale.AuditTrailGridCH.labor,
                    locale.AuditTrailGridCH.priceLaborUnit,
                    locale.AuditTrailGridCH.totalPrice,
                    locale.AuditTrailGridCH.totalLabor]);
                break;
        }
    });

});