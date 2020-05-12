import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { CloseoutPage } from '../../../common_e2e_files/pages/closeout/closeout.page';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Closeout Labor Direct Labor Footer Navigation Labor', () => {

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

    it('Test01 should navigate back to the main labor screen and verify Direct Labor is displayed',
        async () => {
            await new CloseoutHelper().closeoutLaborDirectLaborFooterNavigationLabor();
            expect(await new CloseoutPage().returnDirectLaborTitleName()).toBe('Direct Labor');             
    });

    let myReporter = {          
        specDone: function(result) {                
            if (result.status === 'failed') {
                new RetryHelper().retryHelperAddFailedSpecFile('closeout-labor-direct-labor-footer-navigation-labor.e2e-spec.ts', 'hcui-e2e', 'specs');
            };
        },
    };    
    jasmine.getEnv().addReporter(myReporter);        
});