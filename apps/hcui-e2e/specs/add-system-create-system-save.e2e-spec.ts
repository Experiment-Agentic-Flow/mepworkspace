import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { SystemsHelper } from '../specHelperFiles/systems.helper';
import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();
export var _systemsPicklistPage: SystemsPicklistPage = new SystemsPicklistPage();

describe('Add System Create System Save', () => {

    beforeAll(async () => {
        await _hcui_navigationHelperUtil.navigateToUploadDrawing();
        await new SystemsHelper().addSystemCreateSystemSave();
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

    it('Test01 should create system and save Test System Name',
        async () => {           
            expect(await _systemsPicklistPage.returnTestSystemNameSystemDisplayed()).toBe('Test System Name');             
    });

    it('Test02 should have picklist Copper, Type L, 95/5 Soldered',
        async () => {
            expect(await _systemsPicklistPage.returnCopperTypeL955SolderedAddedPicklist()).toEqual(['Copper, Type L, 95/5 Solder']);             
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
                new RetryHelper().retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, 'add-system-create-system-save.e2e-spec.ts', 'hcui-e2e', 'specs');
            }; // end if            
        }, // end suiteDone
    }; // end myReporter
    jasmine.getEnv().addReporter(myReporter);        
});