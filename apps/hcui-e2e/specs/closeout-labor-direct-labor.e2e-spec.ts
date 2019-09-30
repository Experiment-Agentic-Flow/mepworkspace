import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Direct Labor', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const closeoutHelper = new CloseoutHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();
        //let closeoutHelper = await new CloseoutHelper();

        await hcui_navigationHelperUtil.navigateToCloseoutAfterCreatingEstimate();
                   
        await closeoutHelper.closeoutLaborDirectLabor();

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

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();

        await hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should have Description title',
        async () => {
            
            // Create instance of CloseoutHelper page object
            //let closeoutHelper = await new CloseoutHelper();

            //expect(await closeoutHelper.verifyCloseoutLaborDirectLabor()[0]).toBe('Description');

            let result = await closeoutHelper.verifyCloseoutLaborDirectLabor();
            expect(result[0]).toBe('Description');
             
    });
    
    it('Test02 should have Foreman title',
        async () => {
            
            // Create instance of CloseoutHelper page object
            //let closeoutHelper = await new CloseoutHelper();          

            //expect(await closeoutHelper.verifyCloseoutLaborDirectLabor()[1]).toBe('Foreman');

            let resul2 = await closeoutHelper.verifyCloseoutLaborDirectLabor();
            expect(resul2[1]).toBe('Foreman');

             
    });    

    it('Test03 should have Journeyman title',
        async () => {
            
            // Create instance of CloseoutHelper page object
            //let closeoutHelper = await new CloseoutHelper();          

            //expect(await closeoutHelper.verifyCloseoutLaborDirectLabor()[2]).toBe('Journeyman');

            let resul3 = await closeoutHelper.verifyCloseoutLaborDirectLabor();
            expect(resul3[2]).toBe('Journeyman');
             
    });

    it('Test04 should have Apprentice title',
        async () => {
            
            // Create instance of CloseoutHelper page object
            //let closeoutHelper = await new CloseoutHelper();          

            //expect(await closeoutHelper.verifyCloseoutLaborDirectLabor()[3]).toBe('Apprentice');

            let resul4 = await closeoutHelper.verifyCloseoutLaborDirectLabor();
            expect(resul4[3]).toBe('Apprentice');
             
    });

    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function() {

            let specFileName = 'closeout-labor-direct-labor.e2e-spec.ts';

            //let retryHelper = new RetryHelper();

            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;

            if (countOfFailedItStatments > 0) {

                retryHelper.retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName);

            }; // end if
            
        }, // end suiteDone

    }; // end myReporter

    jasmine.getEnv().addReporter(myReporter);
        
});