import { browser, by, element, $, $$ } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { EstimateHelper } from '../specHelperFiles/Estimate.helper';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';



describe('HCUI - Create estimate', () => {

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


    it('HCUI - should create estimate',
        () => {
            
            let estimateHelper = new EstimateHelper();

            // need the captial E EstimateHelper to use the static variable estimateName
            let estimateNameUsedInTest = EstimateHelper.estimateName;

            estimateHelper.createEstimate();
            
            expect(estimateHelper.verifyCreateEstimate()).toBe('estimateNameUsedInTest');
             
        });

        let myReporter = {          
          specDone: function(result) {
      
            if (result.status === 'failed') {

                let retryHelper = new RetryHelper();
                let logonSpec = 'create-estimate.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(logonSpec);
            };
          },
        };
        
        jasmine.getEnv().addReporter(myReporter);

});
