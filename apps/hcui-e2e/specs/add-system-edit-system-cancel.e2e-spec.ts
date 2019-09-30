import { browser } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Add System Edit System Cancel', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const systemsHelper = new SystemsHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();

        await  hcui_navigationHelperUtil.navigateToAddSystem();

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

    it('Test01 should cancel editing a system name and keep the original name of Potable Water, Cold',
        async () => {
            
            // Create instance of SystemsHelper page object
            //let systemsHelper = await new SystemsHelper();

            await systemsHelper.addSystemEditSystemCancel();

            // the cancel causes the system to not be present
            expect(await systemsHelper.verifyAddSystemEditSystemCancel()).toBe('Potable Water, Cold');
             
    });
    
    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                
                //let retryHelper = new RetryHelper();
                let specName = 'add-system-edit-system-cancel.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
        
    jasmine.getEnv().addReporter(myReporter);
        
});