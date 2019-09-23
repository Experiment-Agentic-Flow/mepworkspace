import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor', () => {

    beforeAll(async () => {

        let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();
        let closeoutHelper = await new CloseoutHelper();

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

        let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();

        await hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should have Labor tab',
        async () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = await new CloseoutHelper();

            expect(await closeoutHelper.verifyCloseoutLabor()[0]).toBe('Labor');
             
    });

    it('Test02 should have Rental Equipment tab',
        async () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = await new CloseoutHelper();          

            expect(await closeoutHelper.verifyCloseoutLabor()[1]).toBe('Rental Equipment');
             
    });

    it('Test03 should have General Expenses tab',
        async () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = await new CloseoutHelper();          

            expect(await closeoutHelper.verifyCloseoutLabor()[2]).toBe('General Expenses');
             
    });

    it('Test04 should have Sub-contractors tab',
        async () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = await new CloseoutHelper();          

            expect(await closeoutHelper.verifyCloseoutLabor()[3]).toBe('Sub-contractors');
             
    });

    it('Test05 should have Final Pricing tab',
        async () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = await new CloseoutHelper();          

            expect(await closeoutHelper.verifyCloseoutLabor()[4]).toBe('Final Pricing');
             
    });

    it('Test06 should have Direct Labor section',
        async () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = await new CloseoutHelper();          

            expect(await closeoutHelper.verifyCloseoutLabor()[5]).toBe('Direct Labor');
             
    });

    it('Test07 should have Breakdown Factoring section',
        async () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = await new CloseoutHelper();          

            expect(await closeoutHelper.verifyCloseoutLabor()[6]).toBe('Breakdown Factoring');
             
    });

    it('Test08 should have Indirect Labor section',
        async () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = await new CloseoutHelper();          

            expect(await closeoutHelper.verifyCloseoutLabor()[7]).toBe('Indirect Labor');
             
    });

    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function() {

            let specFileName = 'closeout-labor.e2e-spec.ts';

            let retryHelper = new RetryHelper();

            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;

            if (countOfFailedItStatments > 0) {

                retryHelper.retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName);

            }; // end if
            
        }, // end suiteDone

    }; // end myReporter

    jasmine.getEnv().addReporter(myReporter);
        
});