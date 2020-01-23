import { browser, by, element, $, $$ } from 'protractor/built';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Add System Delete Picklist Then Cancel', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const systemsHelper = new SystemsHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        await hcui_navigationHelperUtil.navigateToUploadDrawing();
        
        await systemsHelper.addSystemDeletePicklistCancel();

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

    it('Test01 should cancel and then the original picklist Copper, Type L, 95/5 Solder',
        async () => {

            // access the first item in the array
            let result1 = await systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result1[0]).toBe('Copper, Type L, 95/5 Solder');

    });

    it('Test02 should cancel and then the original picklist Malleable Iron, Black, 150#, Thread is displayed',
        async () => {

            // access the second item in the array
            let result2 = await systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result2[1]).toBe('Malleable Iron, Black, 150#, Thread');
            
    });

    it('Test03 should cancel and then the original picklist Carbon Steel, Std Wt, Groove is displayed',
        async () => {

            // access the third item in the array
            let result3 = await systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result3[2]).toBe('Carbon Steel, Std Wt, Groove');

            
    });
    
    it('Test04 should cancel and then the original picklist Carbon Steel, Std Wt, Butt Weld is displayed',
        async () => {

            // access the fourth item in the array
            let result4 = await systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result4[3]).toBe('Carbon Steel, Std Wt, Butt Weld');
            
    });

   it('Test05 should cancel and then the original picklist Copper, Type L, Press is displayed',
    async () => {

            // access the fifth item in the array
            let result5 = await systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result5[4]).toBe('Copper, Type L, Press');
            
    });

    it('Test06 should cancel and then the original picklist PEX, Crimp/Expansion Ring, Plastic Fittings is displayed',
        async () => {

            // access the sixth item in the array
            let result6 = await systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result6[5]).toBe('PEX, Crimp/Expansion Ring, Plastic Fittings');

            
    });

    it('Test07 should cancel and then the original picklist PEX, Crimp/Expansion Ring, Brass Fittings is displayed',
        async () => {            
            
            // access the seventh item in the array           
            let result7 = await systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result7[6]).toBe('PEX, Crimp/Expansion Ring, Brass Fittings');
            
    });
    
    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function() {

            let specName = 'add-system-delete-picklist-cancel.e2e-spec.ts';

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