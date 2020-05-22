// import { browser } from 'protractor/built';
// import { HeaderPage } from '../../../common_e2e_files/pages/ui-common/header.page';
// import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
// import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
// import { EstimateHelper } from '../specHelperFiles/Estimate.helper';

// export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

// describe('Verify Company Name', () => {
//   beforeAll(async () => {
//     await _hcui_navigationHelperUtil.navigateToAllEstimatesPage();
//   });

//   afterEach(async () => {
//     await browser
//       .manage()
//       .logs()
//       .get('browser')
//       .then(function(browserLog) {
//         console.log('\n log: ' + require('util').inspect(browserLog));
//       });
//   });

//   afterAll(async () => {
//     await _hcui_navigationHelperUtil.navigateToLogout();
//   });

//   it('Test01 should verify company name', async () => {
//     await new EstimateHelper().findCompanyName();

//     expect(await new HeaderPage().getCompanyName()).toBe('Trimble QA');
//   });

//   let myReporter = {
//     specDone: function(result) {
//       if (result.status === 'failed') {
//         let application = 'hcui-e2e';

//         let folder = 'specs';

//         let specName = 'verify-company-name.e2e-spec.ts';

//         new RetryHelper().retryHelperAddFailedSpecFile('verify-company-name.e2e-spec.ts', 'hcui-e2e', 'specs');
//       }
//     }
//   };

//   jasmine.getEnv().addReporter(myReporter);
// });
