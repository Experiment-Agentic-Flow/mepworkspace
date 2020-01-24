import { browser } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Add System Create System Cancel', () => {
    
    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const systemsHelper = new SystemsHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        await hcui_navigationHelperUtil.navigateToUploadDrawing();

        await systemsHelper.addSystemCreateSystemCancel();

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

    it('Test01 should only be one system by default after hitting cancel',
        async () => {

            let numberOfSystems = 1;
            
            let result = await systemsHelper.verifyAddSystemCreateSystemCancel();
            
            expect(result[0]).toBe(numberOfSystems);

    });

    it('Test02 should have default system Job Items',
        async () => {
            
            let result2 = await systemsHelper.verifyAddSystemCreateSystemCancel();
        
            expect(result2[1]).toBe('Job Items');
            
    });
    
    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function() {

            let specName = 'add-system-create-system-cancel.e2e-spec.ts';

            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;

            if (countOfFailedItStatments > 0) {

                let application = 'hcui-e2e';

                let folder = 'specs';

                retryHelper.retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specName, application, folder);

            }; // end if
            
        }, // end suiteDone

    }; // end myReporter

    jasmine.getEnv().addReporter(myReporter);
        
});