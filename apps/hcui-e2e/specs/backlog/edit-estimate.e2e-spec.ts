// import { browser } from 'protractor/built';
// import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
// import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
// import { EstimateHelper } from '../specHelperFiles/Estimate.helper';

// export var _estimateHelper: EstimateHelper = new EstimateHelper();
// export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

// describe('Edit estimate', () => {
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

//   it('Test01 should edit estimate', async () => {
//     await new EstimateHelper().editEstimate();

//     expect(await _estimateHelper.filterEstimateAndReturnCount(EstimateHelper.estimateName + ' Edited Name')).toBe(1);
//   });

//   let myReporter = {
//     specDone: function(result) {
//       if (result.status === 'failed') {
//         new RetryHelper().retryHelperAddFailedSpecFile('edit-estimate.e2e-spec.ts', 'hcui-e2e', 'specs');
//       }
//     }
//   };

//   jasmine.getEnv().addReporter(myReporter);
// });
