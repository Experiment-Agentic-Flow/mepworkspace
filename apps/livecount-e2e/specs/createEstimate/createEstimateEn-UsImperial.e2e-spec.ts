import { browser, by, element } from 'protractor/built';
import { LogonHelper } from '../../specHelperFiles/logon.helper';
import { EstimatesPage } from '../../../hcui-e2e/page-models/estimates/estimates.page';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';

describe('Create New Estimate en-US Imperial', () => {
    
    const _estimatesPage = new EstimatesPage();
    const _estimateHelper = new EstimatesHelper();
    const _estimate = new Estimate();

    beforeAll(async() => {

        await new LogonHelper().logonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
        await _estimateHelper.CreateEstimate(_estimate)

     });
     

    // after each test check if the log has any reported errors or warnings
    afterEach(async() => {

        await browser.manage()
            .logs()
            .get('browser')
            .then(function (browserLog) {
                console.log('\n log: ' + require('util').inspect(browserLog));
            });
    });

    it('should verify Filter Estimates text field is present',
    async() => {          
        expect(await _estimatesPage.isDisplayedFilterEstimatesField()).toBe(true);   
    }); 

    it('should verify Create Estimate button is present',
    async() => {          
        expect(await _estimatesPage.isDisplayedCreateEstimateButton()).toBe(true);   
    }); 

    it('should verify Company Name',
    async() => {          
        expect(await _estimatesPage.getTextUserAccountCompanyName()).toBe('LCC Protractor');   
    }); 

    it('should verify User Name',
    async() => {          
        expect(await _estimatesPage.getTextUserAccountUserName()).toBe('LCC Protractor');   
    }); 

});



