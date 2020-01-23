import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const closeoutHelper = new CloseoutHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        await hcui_navigationHelperUtil.navigateToCreateEstimate();
                   
        await closeoutHelper.closeoutLabor();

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

    it('Test01 should have Labor tab',
        async () => {

            let result1 = await closeoutHelper.verifyCloseoutLabor();
            expect(result1[0]).toBe('Labor');
             
    });

    it('Test02 should have Rental Equipment tab',
        async () => {

            let result2 = await closeoutHelper.verifyCloseoutLabor();
            expect(result2[1]).toBe('Rental Equipment');
             
    });

    it('Test03 should have General Expenses tab',
        async () => {

            let result3 = await closeoutHelper.verifyCloseoutLabor();
            expect(result3[2]).toBe('General Expenses');
             
    });

    it('Test04 should have Sub-contractors tab',
        async () => {

            let result4 = await closeoutHelper.verifyCloseoutLabor();
            expect(result4[3]).toBe('Sub-contractors');
             
    });

    it('Test05 should have Final Pricing tab',
        async () => {

            let result5 = await closeoutHelper.verifyCloseoutLabor();
            expect(result5[4]).toBe('Final Pricing');
             
    });

    it('Test06 should have Direct Labor section',
        async () => {

            let result6 = await closeoutHelper.verifyCloseoutLabor();
            expect(result6[5]).toBe('Direct Labor');
             
    });

    it('Test07 should have Breakdown Factoring section',
        async () => {

            let result7 = await closeoutHelper.verifyCloseoutLabor();
            expect(result7[6]).toBe('Breakdown Factoring');
             
    });

    it('Test08 should have Indirect Labor section',
        async () => {

            let result8 = await closeoutHelper.verifyCloseoutLabor();
            expect(result8[7]).toBe('Indirect Labor');
             
    });

    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function() {

            let specName = 'closeout-labor.e2e-spec.ts';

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