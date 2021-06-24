import { browser, by, element } from 'protractor/built';
import * as PagesResources from '../../../hcui-e2e/common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../hcui-e2e/page-models/common/header.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { HoneycombIndexPage } from "../../../hcui-e2e/src/app/pages/honeycomb-index.page";

describe('Logon to LC Next and verify Estimates page is displayed', () => {
    
    const _headerPage = new HeaderPage();
    const _navigationHelper = new NavigationHelper();
    const _honeycombIndexPage = new HoneycombIndexPage();

    beforeAll(async() => {

        if (!(await _headerPage.IsUserSettingsDisplayed())) {
            await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
          } else {
            await _navigationHelper.DirectlyTo(PagesResources.Customers);
          }
          await _honeycombIndexPage.clickUserSettingsButton();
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
        //expect(await _estimatesPage.isDisplayedFilterEstimatesField()).toBe(true);   
    }); 

    it('should verify Create Estimate button is present',
    async() => {          
        //expect(await _estimatesPage.isDisplayedCreateEstimateButton()).toBe(true);   
    }); 

    it('should verify Company Name',
    async() => {          
        //expect(await _estimatesPage.getTextUserAccountCompanyName()).toBe('LCC Protractor');   
    }); 

    it('should verify User Name',
    async() => {          
        //expect(await _estimatesPage.getTextUserAccountUserName()).toBe('LCC Protractor');   
    }); 

});



