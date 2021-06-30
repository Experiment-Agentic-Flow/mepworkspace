import { browser, by, element } from 'protractor/built';
import { HeaderPage } from '../../../hcui-e2e/page-models/common/header.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { EstimatesPage } from '../../../hcui-e2e/page-models/estimates/estimates.page';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import * as PagesResources from '../../../hcui-e2e/common/resources/pages/pages.resources.json';

describe('Create New Estimate en-US Imperial and verify estimate creation', () => {
    
    const _estimate = new Estimate();
    const _headerPage = new HeaderPage();
    const _estimatesPage = new EstimatesPage();
    const _navigationHelper = new NavigationHelper();
    const _estimateHelper = new EstimatesHelper();

    beforeAll(async() => {

        if (!(await _headerPage.IsUserSettingsDisplayed())) {
            await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
          } else {
            await _navigationHelper.DirectlyTo(PagesResources.Customers);
          }
        await _estimateHelper.CreateFirstEstimate(_estimate)

     });

     afterAll(async()  => {
        await _estimateHelper.DeleteAllEstimates();
      })


    it('should verify Estimate Name is present in header', async() => {          
        expect(await _estimatesPage.GetEstimateNameText()).toBe(_estimate.EstimateName);  
    }); 

});



