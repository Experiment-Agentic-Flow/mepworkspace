import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Breakdown Factoring Total Global Hours', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const closeoutHelper = new CloseoutHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();

        await hcui_navigationHelperUtil.navigatToSystemWithoutDrawing();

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

    it('Test01 should have Total Global Hours = 4.360 on dev 3.780 on stage',
        async () => {
            
            // Create instance of CloseoutHelper page object
            //let closeoutHelper = await new CloseoutHelper();

            await closeoutHelper.closeoutLaborBreakdownFactoringTotalGlobalHours();

            expect(await closeoutHelper.verifyCloseoutLaborBreakdownFactoringTotalGlobalHours()).toBe('3.780');
             
    });
    
    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                
                //let retryHelper = new RetryHelper();
                let specName = 'closeout-labor-breakdown-factoring-total-global-hours.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);
        
});