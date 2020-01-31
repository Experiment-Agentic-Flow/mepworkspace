import { browser } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Add System Create System Missing Info', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const systemsHelper = new SystemsHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        await hcui_navigationHelperUtil.navigateToUploadDrawing();        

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

    it('Test01 should create system with missing info - System name is required',
        async () => {

            await systemsHelper.addSystemCreateSystemMissingInfo();
            
            // should create system with missing info - System name is required
            expect(await systemsHelper.verifyAddSystemCreateSystemMissingInfo()).toBe('System name is required');
             
    });

    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {

                let application = 'hcui-e2e';
                
                let folder = 'specs';
                
                let specName = 'add-system-create-system-missing-info.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);
            };
        },
    };
        
    jasmine.getEnv().addReporter(myReporter);
        
});
