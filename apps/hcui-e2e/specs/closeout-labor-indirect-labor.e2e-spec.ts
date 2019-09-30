import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Indirect Labor', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const closeoutHelper = new CloseoutHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();
        //let closeoutHelper = await new CloseoutHelper();

        await hcui_navigationHelperUtil.navigateToUploadDrawing();
                   
        await closeoutHelper.closeoutLaborIndirectLabor();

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

    it('Test01 should have General Foreman Description',
        async () => {
            
            // Create instance of CloseoutHelper page object
            //let closeoutHelper = await new CloseoutHelper();

            //expect(await closeoutHelper.verifyCloseoutLaborIndirectLabor()[0]).toBe('General Foreman');

            let result1 = await closeoutHelper.verifyCloseoutLaborIndirectLabor();
            expect(result1[0]).toBe('General Foreman');
             
    });    
    
    it('Test02 should have Project Manager Description',
        async () => {
            
            // Create instance of CloseoutHelper page object
            //let closeoutHelper = await new CloseoutHelper();          

            //expect(await closeoutHelper.verifyCloseoutLaborIndirectLabor()[1]).toBe('Project Manager');

            let result2 = await closeoutHelper.verifyCloseoutLaborIndirectLabor();
            expect(result2[1]).toBe('Project Manager');
             
    });    

    it('Test03 should have Estimator Description',
        async () => {
            
            // Create instance of CloseoutHelper page object
            //let closeoutHelper = await new CloseoutHelper();          

            //expect(await closeoutHelper.verifyCloseoutLaborIndirectLabor()[2]).toBe('Estimator');

            let result3 = await closeoutHelper.verifyCloseoutLaborIndirectLabor();
            expect(result3[2]).toBe('Estimator');
             
    });

    let nameOfFailedItStatementsArray = [];

    let myReporter = {

        specDone: function(result) {

            if (result.failedExpectations.length > 0) {

                nameOfFailedItStatementsArray.push(result.description);

            }; // end if
            
        }, // end specDone

        suiteDone: function() {

            let specFileName = 'closeout-labor-indirect-labor.e2e-spec.ts';

            //let retryHelper = new RetryHelper();

            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;

            if (countOfFailedItStatments > 0) {

                retryHelper.retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, specFileName);

            }; // end if
            
        }, // end suiteDone

    }; // end myReporter

    jasmine.getEnv().addReporter(myReporter);
        
});