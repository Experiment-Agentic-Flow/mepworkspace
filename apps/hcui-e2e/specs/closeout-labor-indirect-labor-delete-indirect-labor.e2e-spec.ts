import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { CloseoutIndirectLaborPage } from '../../../common_e2e_files/pages/closeout/closeout-indirect-labor.page';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Closeout Labor Indirect Labor Delete Indirect Labor', () => {
    
    beforeAll(async () => {
        await _hcui_navigationHelperUtil.navigateToCloseoutAfterGettingToTakeoffPage();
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

    it('Test01 should have Estimator removed and the isPresent() method returns false',
        async () => {
            await new CloseoutHelper().closeoutLaborIndirectLaborDeleteIndirectLabor();
            expect(await new CloseoutIndirectLaborPage().returnIsEstimatorDescriptionPresent()).toBe(false);             
    });
    
    let myReporter = {          
        specDone: function(result) {                
            if (result.status === 'failed') {
                new RetryHelper().retryHelperAddFailedSpecFile('closeout-labor-indirect-labor-delete-indirect-labor.e2e-spec.ts', 'hcui-e2e', 'specs');
            };
        },
    };    
    jasmine.getEnv().addReporter(myReporter);        
});