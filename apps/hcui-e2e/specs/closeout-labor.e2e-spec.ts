import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { CloseoutPage } from '../../../common_e2e_files/pages/closeout/closeout.page';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';


export var _closeoutPage: CloseoutPage = new CloseoutPage();
export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Closeout Labor', () => {

    beforeAll(async () => {
        await _hcui_navigationHelperUtil.navigateToCreateEstimate();                   
        await new CloseoutHelper().closeoutLabor();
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

    it('Test01 should have Labor tab',
        async () => {
            expect(await _closeoutPage.returnLaborTabName()).toBe('Labor');             
    });

    it('Test02 should have Rental Equipment tab',
        async () => {
            expect(await _closeoutPage.returnRentalEquipmentTabName()).toBe('Rental Equipment');             
    });

    it('Test03 should have General Expenses tab',
        async () => {
            expect(await _closeoutPage.returnGeneralExpensesTabName()).toBe('General Expenses');             
    });

    it('Test04 should have Sub-contractors tab',
        async () => {
            expect(await _closeoutPage.returnSubContractorsTabName()).toBe('Sub-contractors');             
    });

    it('Test05 should have Final Pricing tab',
        async () => {
            expect(await _closeoutPage.returnFinalPricingTabName()).toBe('Final Pricing');             
    });

    it('Test06 should have Direct Labor section',
        async () => {
            expect(await _closeoutPage.returnDirectLaborTitleName()).toBe('Direct Labor');             
    });

    it('Test07 should have Breakdown Factoring section',
        async () => {
            expect(await _closeoutPage.returnBreakdownFactoringTitleName()).toBe('Breakdown Factoring');             
    });

    it('Test08 should have Indirect Labor section',
        async () => {
            expect(await _closeoutPage.returnIndirectLaborTitleName()).toBe('Indirect Labor');             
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
                new RetryHelper().retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, 'closeout-labor.e2e-spec.ts', 'hcui-e2e', 'specs');
            }; // end if            
        }, // end suiteDone
    }; // end myReporter
    jasmine.getEnv().addReporter(myReporter);        
});