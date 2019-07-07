import { browser, by, element, $, $$ } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Add System Delete Picklist Then Cancel', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
        let systemsHelper = new SystemsHelper(); 

        hcui_navigationHelperUtil.navigateToUploadDrawing();
        
        systemsHelper.addSystemDeletePicklistCancel();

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

    it('Test01 should cancel and then the original picklist Black Malleable Iron, 150#, Threaded is displayed',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // access the first item in the array
            expect(systemsHelper.verifyAddSystemDeletePicklistCancel()[0]).toBe('Black Malleable Iron, 150#, Threaded');
            
    });

    it('Test02 should cancel and then the original picklist Carbon Steel, STD WT, Grooved is displayed',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // access the second item in the array
            expect(systemsHelper.verifyAddSystemDeletePicklistCancel()[1]).toBe('Carbon Steel, STD WT, Grooved');
            
    });

    it('Test03 should cancel and then the original picklist Carbon Steel, STD WT, Buttweld is displayed',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // access the third item in the array
            expect(systemsHelper.verifyAddSystemDeletePicklistCancel()[2]).toBe('Carbon Steel, STD WT, Buttweld');
            
    });
    
    it('Test04 should cancel and then the original picklist Copper, Type L, Press is displayed',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // access the fourth item in the array
            expect(systemsHelper.verifyAddSystemDeletePicklistCancel()[3]).toBe('Copper, Type L, Press');
            
    });

    it('Test05 should cancel and then the original picklist PEX, Crimp/Expansion, Plastic Fittings is displayed',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // access the fifth item in the array
            expect(systemsHelper.verifyAddSystemDeletePicklistCancel()[4]).toBe('PEX, Crimp/Expansion, Plastic Fittings');
            
    });

    it('Test06 should cancel and then the original picklist PEX, Crimp/Expansion, Brass Fittings is displayed',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // access the sixth item in the array
            expect(systemsHelper.verifyAddSystemDeletePicklistCancel()[5]).toBe('PEX, Crimp/Expansion, Brass Fittings');
            
    });

    it('Test07 should cancel and then the original picklist Copper, DWV, Type L, 50/50 Soldered is displayed',
        () => {
            
            // Create instance of SystemsHelper page object
            let systemsHelper = new SystemsHelper();

            // access the seventh item in the array
            expect(systemsHelper.verifyAddSystemDeletePicklistCancel()[6]).toBe('Copper, DWV, Type L, 50/50 Soldered');
            
    });
    
    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function() {

            let specFileName = 'add-system-delete-picklist-cancel.e2e-spec.ts';

            let retryHelper = new RetryHelper();

            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;

            if (countOfFailedItStatments > 0) {

                retryHelper.retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName);

            }; // end if
            
        }, // end suiteDone

    }; // end myReporter

    jasmine.getEnv().addReporter(myReporter);
        
});