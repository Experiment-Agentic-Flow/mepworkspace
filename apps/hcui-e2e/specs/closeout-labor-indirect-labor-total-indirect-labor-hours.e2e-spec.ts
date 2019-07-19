import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Indirect Labor Edit Description HON-1698', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
        let closeoutHelper = new CloseoutHelper();

        hcui_navigationHelperUtil.navigateToCloseoutAfterCreatingEstimate();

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

    it('Test01 should have display the new name for Estimator under Description = NewName',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();

            closeoutHelper.closeoutLaborIndirectLaborTotalIndirectLaborHours();

            expect(closeoutHelper.verifyCSloseoutLaborIndirectLaborTotalIndirectLaborHours()).toBe('66.666');
             
    });
    
    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                
                let retryHelper = new RetryHelper();
                let specName = 'closeout-labor-indirect-labor-total-indirect-labor-hours.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);
        
});