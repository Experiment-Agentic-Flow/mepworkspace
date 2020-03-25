import { browser } from 'protractor'
import { loginWithoutRegion, logout, login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { RegionPage, Region } from "../../region-selection/pages/region.page";
import { regionData } from "../../../test-data/region/region-data";
import { verifyRegionSupportFfFunctionality, verifyMCAAFlag, verifyLicenseFlag } from '../../../hceu/region-specific-feature-flag/utils/region-ff-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
let using = require('jasmine-data-provider');
import { ffData } from "../../../test-data/region/ff-data"

describe('Multiple Customers - Cust1 with UK region Cust2 with same/different region - mcaa ff', () => {
  const regionPage = new RegionPage();
  const estimatesPage = new EstimatesPage();

  beforeAll(async (done) => {
    await loginWithoutRegion(browser.params.login.customerName);
    await regionPage.selectRegion(Region.CA);
    await regionPage.clickContinueButton();
    done();
  });

  it('Test01 Verify sign in customer1 with region CA', async () => {
    await verifyMCAAFlag(ffData.ff.mcaa, Region.CA);
    await estimatesPage.navigate();
    await verifyRegionSupportFfFunctionality(Region.CA);
    await verifyLicenseFlag(ffData.ff.mcaa, Region.CA);
  });
  using(regionData.region, (data, description) => {
    it('Test02 Case ' + description + ' - Verify signin customer2 with ' + data.flag + ' region', async () => {
      await loginWithoutRegion(browser.params.login.customerName1, true);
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
