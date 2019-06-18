import { browser } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Add System Create System Missing Info', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
        let systemsHelper = new SystemsHelper();

        hcui_navigationHelperUtil.navigateToUploadDrawing();

        systemsHelper.addSystemCreateSystemMissingInfo();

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

    it('Test01 should create system with missing info - System name is required',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // should create system with missing info - System name is required
            expect(systemsHelper.verifyAddSystemCreateSystemMissingInfo()[0]).toBe('System name is required');
             
    });

    it('Test02 should create system with missing info - Units is required',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // should create system with missing info - Units is required
            expect(systemsHelper.verifyAddSystemCreateSystemMissingInfo()[1]).toBe('Units is required');
             
    });

    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function() {

            let specFileName = 'add-system-create-system-missing-info.e2e-spec.ts';

            let retryHelper = new RetryHelper();

            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;

            if (countOfFailedItStatments > 0) {

                retryHelper.retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName);

            }; // end if
            
        }, // end suiteDone

    }; // end myReporter

    jasmine.getEnv().addReporter(myReporter);
        
});
