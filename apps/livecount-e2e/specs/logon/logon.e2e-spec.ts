import { browser } from 'protractor/built';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { HeaderPage } from '../../../hcui-e2e/page-models/common/header.page';
import { HoneycombIndexPage } from "../../../hcui-e2e/src/app/pages/honeycomb-index.page";
import { AllEstimatesPage } from '../../../../common_e2e_files/pages/estimates/allEstimates.page';
import { EventHandler } from '../../../hcui-e2e/common/handlers/event-handler';
import * as PagesResources from '../../../hcui-e2e/common/resources/pages/pages.resources.json';

describe('Logon to LC Next and verify Estimates page is displayed', () => {
    
    const _headerPage = new HeaderPage();
    const _navigationHelper = new NavigationHelper();
    const _honeycombIndexPage = new HoneycombIndexPage();
    const _eventHandler = new EventHandler();
    const _allEstimatesPage = new AllEstimatesPage();

    beforeAll(async() => {

        if (!(await _headerPage.IsUserSettingsDisplayed())) {
            await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
          } else {
            await _navigationHelper.DirectlyTo(PagesResources.Customers);
          }
          await _honeycombIndexPage.clickUserSettingsButton();
        });

        it('should verify Filter Estimates text field is present',
        async() => {          
            expect(await _eventHandler.isElementDisplayed(_allEstimatesPage.filterEstimatesTextbox)).toBe(true);   
        }); 

        it('should verify Create Estimate button is present',
        async() => {          
            expect(await _eventHandler.isElementDisplayed(_allEstimatesPage.createEstimateButton)).toBe(true);   
        }); 

        it('should verify Company Name',
        async() => {          
            expect(await _eventHandler.GetElementText(_headerPage.CompanyName)).toBe('LCC Protractor');   
        }); 

        it('should verify User Name',
        async() => {          
            expect(await _eventHandler.GetElementText(_headerPage.UserName)).toBe('LCC Protractor');   
    }); 

});

