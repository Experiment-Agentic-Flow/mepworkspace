import { browser } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Add System Add Picklist', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();

        hcui_navigationHelperUtil.navigateToUploadDrawing();

    });
     
    afterEach(() => {

        browser.manage()
            .logs()
            .get('browser')
            .then(function (browserLog) {
                console.log('\n log: ' + require('util').inspect(browserLog));
        });
            
    });

    afterAll(() => {        

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();

        hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should Add picklist Forged Steel, 3000#, Threaded',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();
                    
            systemsHelper.addSystemAddPicklist();

            // access the first item in the array
            //expect(systemsHelper.verifyAddSystemAddPicklist()).toBe('Forged Steel, 3000#, Threaded');
            expect(systemsHelper.verifyAddSystemAddPicklist()).toBe('Forged Steel, 3000#, Thread');
            
             
    });

    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                
                let retryHelper = new RetryHelper();
                let specName = 'add-system-add-picklist.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
        
    jasmine.getEnv().addReporter(myReporter);
        
});