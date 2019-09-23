import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Breakdown Factoring Switch - System Drawing', () => {

    beforeAll(async () => {

        let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();
        let closeoutHelper = await new CloseoutHelper();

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

        let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();

        await hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should display Drawing Breakdown',
        async () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = await new CloseoutHelper();

            await closeoutHelper.closeoutLaborBreakdownFactoringSwitchSystemDrawing();

            expect(await closeoutHelper.verifyCloseoutLaborBreakdownFactoringSwitchSystemDrawing()).toBe('Drawing Breakdown');
             
    });
    
    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                
                let retryHelper = new RetryHelper();
                let specName = 'closeout-labor-breakdown-factoring-switch-system-drawing.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);
        
});