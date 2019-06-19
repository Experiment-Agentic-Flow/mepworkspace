import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
        let closeoutHelper = new CloseoutHelper();

        hcui_navigationHelperUtil.navigateToCreateEstimate();
            
        // upload single file            
        closeoutHelper.closeoutLabor();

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

    it('Test01 should have Labor tab',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();

            expect(closeoutHelper.verifyCloseoutLabor()[0]).toBe('Labor');
             
    });

    it('Test02 should have Rental Equipment tab',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();          

            expect(closeoutHelper.verifyCloseoutLabor()[1]).toBe('Rental Equipment');
             
    });

    it('Test03 should have General Expenses tab',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();          

            expect(closeoutHelper.verifyCloseoutLabor()[2]).toBe('General Expenses');
             
    });

    it('Test04 should have Sub-contractors tab',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();          

            expect(closeoutHelper.verifyCloseoutLabor()[3]).toBe('Sub-contractors');
             
    });

    it('Test05 should have Final Pricing tab',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();          

            expect(closeoutHelper.verifyCloseoutLabor()[4]).toBe('Final Pricing');
             
    });

    it('Test06 should have Direct Labor section',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();          

            expect(closeoutHelper.verifyCloseoutLabor()[5]).toBe('Direct Labor');
             
    });

    it('Test07 should have Breakdown Factoring section',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();          

            expect(closeoutHelper.verifyCloseoutLabor()[6]).toBe('Breakdown Factoring');
             
    });

    it('Test08 should have Indirect Labor section',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();          

            expect(closeoutHelper.verifyCloseoutLabor()[7]).toBe('Indirect Labor');
             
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