import { HoneycombIndexPage } from "../../../../app/pages/honeycomb-index.page";
import { browser } from "protractor"
import { login } from "../../../authenticate/utils/login-helper.util";
import { navigateToFullscreenTakeoffPage } from "../../../common/utils/navigation-helper.util";
import { FullscreenTakeoff } from "../../pages/fullscreen-takeoff.page";
import { CompanysettingsPage } from "../../../company-settings/pages/company-settings.page";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { selectRowAndDeleteIt } from "../../utils/fullscreen-takeoff.util";

describe('Spec02 - Select a row from audit trail grid and delete it - ' + browser.params.login.region, () => {
    const fullscreenTakeoff = new FullscreenTakeoff();
    const honeycombIndexPage = new HoneycombIndexPage();
    const companysettingsPage = new CompanysettingsPage();
    const estimatesPage = new EstimatesPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case "US":
                await honeycombIndexPage.clickSettingsCog();
                await honeycombIndexPage.clickCompanySettingsMenuLink();
                await companysettingsPage.selectIndusrty(browser.params.login.industry);
                await estimatesPage.clickOnEstimate(4963);
                await navigateToFullscreenTakeoffPage();
                await fullscreenTakeoff.clickAuditTrailIcon();
                break;
            case "UK":
                await estimatesPage.clickOnEstimate(4963);
                await navigateToFullscreenTakeoffPage();
                await fullscreenTakeoff.clickAuditTrailIcon();
                break;
            case "CH":
                await estimatesPage.clickOnEstimate(4963);
                await navigateToFullscreenTakeoffPage();
                await fullscreenTakeoff.clickAuditTrailIcon();
                break;
        }
        done();
    });

    it('Test01 ensure that the row is selected and deleted from the grid', async () => {
        await selectRowAndDeleteIt(1);
    });

});