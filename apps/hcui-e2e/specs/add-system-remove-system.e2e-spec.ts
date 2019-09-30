import { browser } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Add System Remove System', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const systemsHelper = new SystemsHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();
        //let systemsHelper = await new SystemsHelper();

        await hcui_navigationHelperUtil.navigateToUploadDrawing();

        await systemsHelper.addSystemRemoveSystem();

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

    it('Test01 should Add System Potable Water Cold and then remove it',
        async () => {
            
            // Create instance of SystemsHelper page object
            //let systemsHelper = await new SystemsHelper();

            // only the default Job Items should be present
            let numberOfSystems = 1;

            //expect(await systemsHelper.verifyAddSystemRemoveSystem()[0]).toBe(numberOfSystems);

            let result1 = await systemsHelper.verifyAddSystemRemoveSystem();
            expect(result1[0]).toBe(numberOfSystems);
             
    });

    it('Test02 should have default system Job Items',
        async () => {
            
            // Create instance of SystemsHelper page object
            //let systemsHelper = await new SystemsHelper();

            // after cancel the only system that should be displayed is Job Items
            //expect(await systemsHelper.verifyAddSystemRemoveSystem()[1]).toBe('Job Items');

            let result2 = await systemsHelper.verifyAddSystemRemoveSystem();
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

            let specFileName = 'add-system-remove-system.e2e-spec.ts';

            //let retryHelper = new RetryHelper();

            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;

            if (countOfFailedItStatments > 0) {

                retryHelper.retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName);

            }; // end if
            
        }, // end suiteDone

    }; // end myReporter

    jasmine.getEnv().addReporter(myReporter);
        
});