import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { EstimateHelper } from '../specHelperFiles/Estimate.helper';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Verify Company Name', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const estimateHelper = new EstimateHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();

        await hcui_navigationHelperUtil.navigateToAllEstimatesPage();

    });
     
    afterEach(async () => {

        await browser.manage()
            .logs()
            .get('browser')
            .then(function (browserLog) {
                console.log('\n log: ' + require('util').inspect(browserLog));
        });
            
    });

    afterAll(async () => {        

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();

        await hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should verify company name',
        async () => {
            
            //let estimateHelper = await new EstimateHelper();

            await estimateHelper.findCompanyName();
            
            expect(await estimateHelper.verifyCompanyName()).toBe('Trimble QA');
             
    });

    let myReporter = {          
        specDone: function(result) {
    
            if (result.status === 'failed') {

                //let retryHelper = new RetryHelper();
                let specName = 'verify-company-name.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});