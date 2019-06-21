import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { EstimateHelper } from '../specHelperFiles/Estimate.helper';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Delete estimate', () => {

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

    afterAll(() => {        

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();

        hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should delete estimate',
        () => {
            
            let estimateHelper = new EstimateHelper();

            estimateHelper.deleteEstimate();
            
            expect(estimateHelper.verifyDeleteEstimate()).toBe(0);
             
    });

    let myReporter = {          
        specDone: function(result) {
    
            if (result.status === 'failed') {

                let retryHelper = new RetryHelper();
                let specName = 'delete-estimate.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});