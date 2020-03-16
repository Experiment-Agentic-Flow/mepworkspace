import { browser } from 'protractor'
import { loginWithoutRegion, logout, login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { RegionPage, Region } from "../../region-selection/pages/region.page";
import { regionData } from "../../../test-data/region/region-data";
import { ffData } from "../../../test-data/region/ff-data";
import { verifyRegionSupportFfFunctionality, verifyMCAAFlag, verifyLicenseFlag } from '../../../hceu/region-specific-feature-flag/utils/region-ff-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
let using = require('jasmine-data-provider');

describe('Verify region specific feature flag support - Mcaa', () => {
  const regionPage = new RegionPage();
  const estimatesPage = new EstimatesPage();

  beforeEach(async (done) => {
    await loginWithoutRegion(browser.params.login.customerName1, true);
    done();
  });
  using(regionData.region, (data, description) => {
    it('Test' + description + ' Verify selecting ' + data.flag + ' region', async () => {
      await regionPage.selectRegion(data.flag);
      await regionPage.clickContinueButton();
      await verifyMCAAFlag(ffData.ff.mcaa, data.flag);
      await estimatesPage.navigate();
      await verifyRegionSupportFfFunctionality(data.flag);
      await verifyLicenseFlag(ffData.ff.mcaa, data.flag);
    });
  });
  afterEach(async (done) => {
    await regionPage.clearAllStorageAndCookies();
    await logout();
    done();
  });

});
