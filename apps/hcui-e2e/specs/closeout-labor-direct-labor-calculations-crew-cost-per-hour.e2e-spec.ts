import { browser } from 'protractor/built';
import { CloseoutDirectLaborPage } from '../../../common_e2e_files/pages/closeout/closeout-direct-labor.page';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Closeout Labor Direct Labor Calculations Average Cost per Hour', () => {

    beforeAll(async () => {
        await _hcui_navigationHelperUtil.navigateToCloseoutAfterCreatingEstimate();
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

    it('Test01 should have a Average Cost per Hour = $14.51',
        async () => {
            await new CloseoutHelper().closeoutLaborDirectLaborCalculationsCrewCostPerHour();
            expect(await new CloseoutDirectLaborPage().returnAverageRatePerManHour()).toBe('$14.51');             
    });

    let myReporter = {          
        specDone: function(result) {                
            if (result.status === 'failed') {
                new RetryHelper().retryHelperAddFailedSpecFile('closeout-labor-direct-labor-calculations-crew-cost-per-hour.e2e-spec.ts', 'hcui-e2e', 'specs');
            };
        },
    };    
    jasmine.getEnv().addReporter(myReporter);        
});