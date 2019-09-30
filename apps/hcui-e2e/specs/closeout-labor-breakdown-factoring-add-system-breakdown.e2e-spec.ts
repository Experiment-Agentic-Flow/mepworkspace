import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Breakdown Factoring Add System Breakdown', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const closeoutHelper = new CloseoutHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        //let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
        
        await hcui_navigationHelperUtil.navigateToCloseoutAfterCreatingEstimate();

    });
     
    afterEach(async () => {

        browser.manage()
            .logs()
            .get('browser')
            .then(function (browserLog) {
                console.log('\n log: ' + require('util').inspect(browserLog));
        });
            
    });

    afterAll(async () => {        

        //let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();

        await hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should have display System Breakdown',
    async () => {
            
            // Create instance of CloseoutHelper page object
            //let closeoutHelper = new CloseoutHelper();

            await closeoutHelper.closeoutLaborBreakdownFactoringAddSystemBreakdown();

            await expect(await closeoutHelper.verifyCloseoutLaborBreakdownFactoringAddSystemBreakdown()).toBe('System Breakdown');
             
    });
    
    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                
                //let retryHelper = new RetryHelper();
                let specName = 'closeout-labor-breakdown-factoring-add-system-breakdown.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);
        
});