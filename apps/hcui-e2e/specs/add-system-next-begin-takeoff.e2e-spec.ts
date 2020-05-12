import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { TakeoffSideMenuPage } from '../../../common_e2e_files/pages/takeoff/takeoff-side-menu.page';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Add System Next Begin Takeoff', () => {

    beforeAll(async () => {
        await _hcui_navigationHelperUtil.navigateToUploadDrawing();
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

    it('Test01 should Add System Potable Water Cold and your taken to the takoff canvas',
        async () => {
            await new SystemsHelper().addSystemNextBeginTakeoff();
            expect(await new TakeoffSideMenuPage().getTextFromStartTakeoffButton()).toBe('Start Takeoff');             
    });

    let myReporter = {          
        specDone: function(result) {                
            if (result.status === 'failed') {
                new RetryHelper().retryHelperAddFailedSpecFile('add-system-next-begin-takeoff.e2e-spec.ts', 'hcui-e2e', 'specs');
            };
        },
    };        
    jasmine.getEnv().addReporter(myReporter);        
});