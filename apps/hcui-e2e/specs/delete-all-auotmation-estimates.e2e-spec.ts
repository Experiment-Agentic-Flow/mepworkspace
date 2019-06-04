import { browser, by, element, $, $$ } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util.js';
import { EstimateHelper } from '../specHelperFiles/Estimate.helper.js';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util.js';



describe('HCUI - Delete all automation estimates', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();

        hcui_navigationHelperUtil.navigateToAllEstimatesPage();

     });
     
    afterEach(() => {

        browser.manage()
            .logs()
            .get('browser')
            .then(function (browserLog) {
                console.log('\n log: ' + require('util').inspect(browserLog));
            });
            
    });


    it('HCUI - should delete all automation estimates',
        () => {
            
            let estimateHelper = new EstimateHelper();

            estimateHelper.deleteAllAuotmationEstimates();
            
            expect(estimateHelper.verifyDeleteAllAuotmationEstimates()).toBe(0);
             
        });

        let myReporter = {          
          specDone: function(result) {
      
            if (result.status === 'failed') {

                let retryHelper = new RetryHelper();
                let logonSpec = 'HCUI_deleteAllAuotmationEstimates.spec.js';
                let system = 'hcui-e2e';

                retryHelper.retryHelperAddFailedSpecFile(system, logonSpec);
            };
          },
        };
        
        jasmine.getEnv().addReporter(myReporter);

});
