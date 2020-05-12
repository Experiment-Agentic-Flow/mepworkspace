import { browser, by, element, $, $$ } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();
export var _systemsHelper: SystemsHelper = new SystemsHelper();
export var _systemsPicklistPage: SystemsPicklistPage = new SystemsPicklistPage();

describe('Add System Delete Picklist Then Cancel', () => {

    beforeAll(async () => {
        await _hcui_navigationHelperUtil.navigateToUploadDrawing();        
        await _systemsHelper.addSystemDeletePicklistCancel();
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
        await _hcui_navigationHelperUtil.navigateToLogout();
    });

    it('Test01 should cancel and then the original picklist Heating Hot Water (Return) should display',
        async () => {
            let result1 = await _systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result1[0]).toBe('Heating Hot Water (Return)');
    });

    it('Test02 should cancel and then the original picklist Carbon Steel, Std Wt, Groove is displayed',
        async () => {
            let result2 = await _systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result2[1]).toBe('Carbon Steel, Std Wt, Groove');            
    });

    it('Test03 should cancel and then the original picklist Copper, Type L, Press is displayed',
        async () => {
            let result3 = await _systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result3[2]).toBe('Copper, Type L, Press');            
    });
    
    it('Test04 should cancel and then the original picklist Copper, Type L, 95/5 Solder is displayed',
        async () => {
            let result4 = await _systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result4[3]).toBe('Copper, Type L, 95/5 Solder');            
    });

   it('Test05 should cancel and then the original picklist Malleable Iron, Black, 150#, Thread is displayed',
    async () => {
            let result5 = await _systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result5[4]).toBe('Malleable Iron, Black, 150#, Thread');            
    });

    it('Test06 should cancel and then the original picklist PEX, Crimp/Expansion Ring, Plastic Fittings is displayed',
        async () => {
            let result6 = await _systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result6[5]).toBe('PEX, Crimp/Expansion Ring, Plastic Fittings');
            
    });

    it('Test07 should cancel and then the original picklist PEX, Crimp/Expansion Ring, Brass Fittings is displayed',
        async () => {
            let result7 = await _systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result7[6]).toBe('PEX, Crimp/Expansion Ring, Brass Fittings');            
    });

    it('Test08 should cancel and then the original picklist Carbon Steel, Std Wt, Butt Weld is displayed',
        async () => {
            let result8 = await _systemsHelper.verifyAddSystemDeletePicklistCancel();
            expect(result8[7]).toBe('Carbon Steel, Std Wt, Butt Weld');            
    });
    
    let nameOfFailedItStatementsArray = [];
    let myReporter = {
        specDone: function(result) {
            if (result.failedExpectations.length > 0) {
                nameOfFailedItStatementsArray.push(result.description);
            }; // end if            
        }, // end specDone
        suiteDone: function() {
            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;
            if (countOfFailedItStatments > 0) {
                new RetryHelper().retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, 'add-system-delete-picklist-cancel.e2e-spec.ts', 'hcui-e2e', 'specs');
            }; // end if            
        }, // end suiteDone
    }; // end myReporter
    jasmine.getEnv().addReporter(myReporter);        
});