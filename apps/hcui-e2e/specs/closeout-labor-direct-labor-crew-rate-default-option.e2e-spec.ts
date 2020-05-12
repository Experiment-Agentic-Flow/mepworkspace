import { browser } from 'protractor/built';
import { CloseoutDirectLaborPage } from '../../../common_e2e_files/pages/closeout/closeout-direct-labor.page';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Closeout Labor Direct Labor Crew Rate (Default Option)', () => {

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

    it('Test01 should have a new Direct Labor Blended Rate Foreman Quantity = 123',
        async () => {
            await new CloseoutHelper().closeoutLaborDirectLaborCrewRateDefaultOption();
            expect(await new CloseoutDirectLaborPage().returnValueInForemanQuantityTextBox()).toBe('123');             
    });

    let myReporter = {          
        specDone: function(result) {                
            if (result.status === 'failed') {
                new RetryHelper().retryHelperAddFailedSpecFile('closeout-labor-direct-labor-crew-rate-default-option.e2e-spec.ts', 'hcui-e2e', 'specs');
            };
        },
    };    
    jasmine.getEnv().addReporter(myReporter);        
});