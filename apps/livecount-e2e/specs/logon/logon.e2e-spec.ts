import { browser, by, element } from 'protractor/built';
import { NavigationHelper } from '../../utilities/NavigationHelper.util';
import { EstimatesPage } from '../../page-models/estimates.page';

export var _estimatesPage : EstimatesPage = new EstimatesPage();

describe('Logon to LC Next and verify Estimates page is displayed', () => {
    
    beforeAll(async() => {

        await new NavigationHelper().logonToSite('lccprotractor@mailinator.com', 'P@ssw0rd');
        
        await _estimatesPage.clickUserAccountButton(); 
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



