import { browser } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Add System Create System Save', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
        let systemsHelper = new SystemsHelper();

        hcui_navigationHelperUtil.navigateToUploadDrawing();

        systemsHelper.addSystemCreateSystemSave();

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

    it('Test01 should create system and save Test System Name',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // access the first item in the array
            expect(systemsHelper.verifyAddSystemCreateSystemSave()[0]).toBe('Test System Name');
             
    });

    it('Test02 should have picklist Copper, Type L, 95/5 Soldered',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // access the second item in the array
            expect(systemsHelper.verifyAddSystemCreateSystemSave()[1]).toBe('Copper, Type L, 95/5 Soldered');
             
    });

    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function() {

            let specFileName = 'add-system-create-system-save.e2e-spec.ts';

            let retryHelper = new RetryHelper();

            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;

            if (countOfFailedItStatments > 0) {

                retryHelper.retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName);

            }; // end if
            
        }, // end suiteDone

    }; // end myReporter

    jasmine.getEnv().addReporter(myReporter);
        
});