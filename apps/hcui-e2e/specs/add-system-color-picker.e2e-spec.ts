import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Add System Color picker', () => {

    beforeAll(async () => {
        await _hcui_navigationHelperUtil.navigateToAddSystem();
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

    it('Test01 should change the color for Potable Water Cold to Navy Blue',
        async () => {            
            await new SystemsHelper().addSystemColor();
            // rgba(0, 11, 105, 1) = Navy Blue
            expect(await new SystemsPicklistPage().returnNewColorDisplayedPotableWaterColdNavyBlue()).toBe('rgba(0, 11, 105, 1)');
    });
    
    let myReporter = {          
        specDone: function(result) {                
            if (result.status === 'failed') {
                new RetryHelper().retryHelperAddFailedSpecFile('add-system-color-picker.e2e-spec.ts', 'hcui-e2e', 'specs');
            };
        },
    };        
    jasmine.getEnv().addReporter(myReporter);        
});