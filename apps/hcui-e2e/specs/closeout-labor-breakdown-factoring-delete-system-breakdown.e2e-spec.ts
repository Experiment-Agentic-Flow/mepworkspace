import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Breakdown Factoring Delete System Breakdown', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const closeoutHelper = new CloseoutHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {
        
        await hcui_navigationHelperUtil.navigateToCloseoutAfterCreatingEstimate();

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

        await hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should delete System Breakdown and it no longer displays and returns false',
        async () => {

            await closeoutHelper.closeoutLaborBreakdownFactoringDeleteSystemBreakdown();

            expect(await closeoutHelper.verifyCloseoutLaborBreakdownFactoringDeleteSystemBreakdown()).toBe(false);
             
    });
    
    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {

                let application = 'hcui-e2e';

                let folder = 'specs';
                
                let specName = 'closeout-labor-breakdown-factoring-delete-system-breakdown.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);
        
});