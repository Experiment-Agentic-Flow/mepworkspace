import { browser } from 'protractor/built';
import { CloseoutDirectLaborPage } from '../../../common_e2e_files/pages/closeout/closeout-direct-labor.page';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';

export var _closeoutDirectLaborPage: CloseoutDirectLaborPage = new CloseoutDirectLaborPage();
export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Closeout Labor Direct Labor', () => {

    beforeAll(async () => {
        await _hcui_navigationHelperUtil.navigateToCloseoutAfterCreatingEstimate();                   
        await new CloseoutHelper().closeoutLaborDirectLabor();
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

    it('Test01 should have Description title',
        async () => {
            expect(await _closeoutDirectLaborPage.returnDescriptionTitleName()).toBe('Description');             
    });
    
    it('Test02 should have Foreman title',
        async () => {
            expect(await _closeoutDirectLaborPage.returnForemanTitleTextBoxName()).toBe('Foreman');             
    });    

    it('Test03 should have Journeyman title',
        async () => {
            expect(await _closeoutDirectLaborPage.returnJourneymanTitleName()).toBe('Journeyman');             
    });

    it('Test04 should have Apprentice title',
        async () => {
            expect(await _closeoutDirectLaborPage.returnApprenticeTitleName()).toBe('Apprentice');             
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
                new RetryHelper().retryHelperAddFailedSpecFileMultipleIts(nameOfFailedItStatementsArray, 'closeout-labor-direct-labor.e2e-spec.ts', 'hcui-e2e', 'specs');
            }; // end if            
        }, // end suiteDone
    }; // end myReporter
    jasmine.getEnv().addReporter(myReporter);        
});