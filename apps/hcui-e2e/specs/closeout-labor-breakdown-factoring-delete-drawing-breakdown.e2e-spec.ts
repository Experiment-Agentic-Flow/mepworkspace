import { browser } from 'protractor/built';
import { CloseoutBreakdownFactoringPage } from '../../../common_e2e_files/pages/closeout/closeout-breakdown-factoring.page';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Closeout Labor Breakdown Factoring Delete Drawing Breakdown', () => {

    beforeAll(async () => {        
        await _hcui_navigationHelperUtil.navigateToCreateEstimate();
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
        await _hcui_navigationHelperUtil.navigateToLogout();
    });

    it('Test01 should delete Drawing Breakdown and it no longer displays and returns false',
        async () => {
            await new CloseoutHelper().closeoutLaborBreakdownFactoringDeleteDrawingBreakdown();            
            expect(await new CloseoutBreakdownFactoringPage().returnIsDrawingBreakdownTextPresent()).toBe(false);             
    });
    
    let myReporter = {          
        specDone: function(result) {                
            if (result.status === 'failed') {
                new RetryHelper().retryHelperAddFailedSpecFile('closeout-labor-breakdown-factoring-delete-drawing-breakdown.e2e-spec.ts', 'hcui-e2e', 'specs');
            };
        },
    };    
    jasmine.getEnv().addReporter(myReporter);        
});