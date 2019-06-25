import { browser } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Add System Cancel', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
        let systemsHelper = new SystemsHelper();

        hcui_navigationHelperUtil.navigateToUploadDrawing();

        systemsHelper.addSystemCancel();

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

    it('Test01 should cancel adding a system',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // only the default Job Items should be present
            let numberOfSystems = 1;

            // the cancel causes the system to not be present
            expect(systemsHelper.verifyAddSystemCancel()[0]).toBe(numberOfSystems);
             
    });

    it('Test02 should have default system Job Items',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // after cancel the only system that should be displayed is Job Items
            expect(systemsHelper.verifyAddSystemCancel()[1]).toBe('Job Items');
             
    });
    
    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function() {

            let specFileName = 'add-system-cancel.e2e-spec.ts';

            let retryHelper = new RetryHelper();

            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;

            if (countOfFailedItStatments > 0) {

                retryHelper.retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName);

            }; // end if
            
        }, // end suiteDone

    }; // end myReporter

    jasmine.getEnv().addReporter(myReporter);
        
});