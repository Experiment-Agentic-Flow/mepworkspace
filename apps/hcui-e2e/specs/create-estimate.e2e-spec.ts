import { browser } from 'protractor/built';
import { HeaderPage } from '../../../common_e2e_files/pages/ui-common/header.page';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { EstimateHelper } from '../specHelperFiles/Estimate.helper';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Create estimate', () => {
  beforeAll(async () => {
    await _hcui_navigationHelperUtil.navigateToAllEstimatesPage();
  });

  afterEach(async () => {
    await browser
      .manage()
      .logs()
      .get('browser')
      .then(function(browserLog) {
        console.log('\n log: ' + require('util').inspect(browserLog));
      });
  });

  afterAll(async () => {
    await _hcui_navigationHelperUtil.navigateToLogout();
  });

  it('Test01 should create estimate', async () => {
    await new EstimateHelper().findUserName();
    await expect(await new HeaderPage().getEstimateName()).toBe(await EstimateHelper.estimateName);
  });

  let myReporter = {
    specDone: function(result) {
      if (result.status === 'failed') {
        new RetryHelper().retryHelperAddFailedSpecFile('create-estimate.e2e-spec.ts', 'hcui-e2e', 'specs');
      }
    }
  };
  jasmine.getEnv().addReporter(myReporter);
});
