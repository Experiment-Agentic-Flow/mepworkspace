import { browser, by, element, $, $$ } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';



describe('Add System', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
        let systemsHelper = new SystemsHelper();

        hcui_navigationHelperUtil.navigateToUploadDrawing();        
            
        // upload single file            
        systemsHelper.addSystem();

     });
     
    afterEach(() => {

        browser.manage()
            .logs()
            .get('browser')
            .then(function (browserLog) {
                console.log('\n log: ' + require('util').inspect(browserLog));
            });
            
    });


    it('should add system Potable Water, Cold',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            expect(systemsHelper.verifyAddSystem()).toBe('Potable Water, Cold');
             
        });

    it('should add system Potable Water, Cold and have picklist Copper, Type L, Press',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();          

            expect(systemsHelper.verifyPicklistCopperTypeLPressResult()).toBe('xCopper, Type L, Press');
             
        });

    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            console.log('result.description!!!!!!!!!!!!!!!!:' + result.description + '!!!!!!!!!!!!!');

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function(result) {

            let specFileName = 'add-system.e2e-spec.ts';

            let retryHelper = new RetryHelper();

            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;

            if (countOfFailedItStatments > 0) {

                retryHelper.retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName);

            }; // end if
            
        }, // end suiteDone

    }; // end myReporter

    jasmine.getEnv().addReporter(myReporter);
        
});
