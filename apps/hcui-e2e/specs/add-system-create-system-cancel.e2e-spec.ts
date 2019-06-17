import { browser, by, element, $, $$ } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';



describe('Add System Create System Cancel', () => {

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


    it('Test01 should only be one system by default after hitting cancel',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();
                    
            systemsHelper.addSystemCreateSystemCancel();

            // should only be one system by default after hitting cancel
            expect(systemsHelper.verifyAddSystemCreateSystemCancel()).toBe(1);
             
        });

    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                
                let retryHelper = new RetryHelper();
                let specName = 'add-system-create-system-cancel.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
        };
        
        jasmine.getEnv().addReporter(myReporter);
        
});
