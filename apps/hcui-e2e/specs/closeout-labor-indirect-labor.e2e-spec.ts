import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { CloseoutIndirectLaborPage } from '../../../common_e2e_files/pages/closeout/closeout-indirect-labor.page';

export var _closeoutIndirectLaborPage: CloseoutIndirectLaborPage = new CloseoutIndirectLaborPage();
export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Closeout Labor Indirect Labor', () => {

    beforeAll(async () => {
        await _hcui_navigationHelperUtil.navigateToUploadDrawing();                   
        await new CloseoutHelper().closeoutLaborIndirectLabor();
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

    it('Test01 should have General Foreman Description',
        async () => {
            expect(await _closeoutIndirectLaborPage.returnGeneralFormenDescription()).toBe('General Foreman');             
    });    
    
    it('Test02 should have Project Manager Description',
        async () => {
            expect(await _closeoutIndirectLaborPage.returnProjectManagerDescription()).toBe('Project Manager');             
    });    

    it('Test03 should have Estimator Description',
        async () => {
            expect(await _closeoutIndirectLaborPage.returnEstimatorDescription()).toBe('Estimator');             
    });

    let nameOfFailedItStatementsArray = [];
    let myReporter = {
        specDone: function(result) {
            if (result.failedExpectations.length > 0) {
                nameOfFailedItStatementsArray.push(result.description);
            }; // end if            
        }, // end specDone
        suiteDone: function() {
            let specName = 'closeout-labor-indirect-labor.e2e-spec.ts';
            let countOfFailedItStatments = nameOfFailedItStatementsArray.length;
            if (countOfFailedItStatments > 0) {
                new RetryHelper().retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, 'closeout-labor-indirect-labor.e2e-spec.ts', 'hcui-e2e', 'specs');
            }; // end if            
        }, // end suiteDone
    }; // end myReporter
    jasmine.getEnv().addReporter(myReporter);        
});