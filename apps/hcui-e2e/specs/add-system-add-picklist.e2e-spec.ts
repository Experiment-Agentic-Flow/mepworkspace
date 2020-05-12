import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Add System Add Picklist', () => {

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

    it('Test01 should Add picklist Forged Steel, 3000#, Threaded',
    async () => {                    
            await new SystemsHelper().addSystemAddPicklist();
            expect(await new SystemsPicklistPage().returnForgedSteel3000ThreadAddedPicklist()).toBe('Forged Steel, 3000#, Thread');            
    });

    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                new RetryHelper().retryHelperAddFailedSpecFile('add-system-add-picklist.e2e-spec.ts', 'hcui-e2e', 'specs');
            };
        },
    };        
    jasmine.getEnv().addReporter(myReporter);        
});