import { browser } from "protractor";
import { EstimatesHelper } from "../../../../common/helpers/estimates/estimates.helper";
import { estimateUS, estimateUK } from "../../../../common/data-setup/estimates/create-estimate.data";
import { CustomerHelper } from "../../../../common/helpers/common/customer.helper";
import { NavigationHelper } from "../../../../common/helpers/common/navigation.helper";
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import { NameHandler } from "../../../../common/handlers/name-handler";
import { CompanySettingsHelper } from "../../../../common/helpers/company-settings/company-settings.helper";
import { Estimate } from "../../../../common/data-setup/estimates/estimate";
import { DrawingsPage } from "../../../../page-models/estimates/estimate-setup/drawings.page";
import { SearchPage } from '../../../../page-models/estimates/takeoff/search.page';
import { searchData } from "../../../../test-data/search-data/search-data";
import { EventHandler } from '../../../../common/handlers/event-handler';
import { SearchItemHelper } from "../../../../common/helpers/estimates/takeoff/search-item.helper";
import { protractor } from "protractor/built/ptor";
import { searchAndAddTakeoffItem, searchText } from "../../../../src/libs/takeoff-ticksheet/content-search/utils/content-search.util";
import { BrowserStack } from "protractor/built/driverProviders";

describe('Test - Search', () => {
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _navigationHelper = new NavigationHelper();
  const _search = new SearchPage();
  const _searchItemHelper = new SearchItemHelper();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(
        browser.params.regionLogin.email,
        browser.params.regionLogin.password
      );
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  describe('US Electrical Company - Full screen takeoff, Search', () => {
    const EstimateName = new NameHandler().generateUniqueName(estimateUK, 'Search-NewFullscreenTakeoff', 'Search-NewFullscreenTakeoffId');
    beforeAll(async () => {
        await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UK_Company);
        //await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
        await new EstimatesHelper().createNewEstimate(EstimateName);
        await new DrawingsPage().ClickNextBeginTakeoffButton();

    });

    it('should page be loaded', async () => {
        await _search.HasPageLoaded();
    });

    it('should click on search icon without any keyword', async () => {
        await searchText('', false);

        expect(await _search.ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
    });

    it('should make an invalid search', async () => {
        await searchText('testaaa', false);

        expect(await _search.ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
    });

    it('should make an valid search and clear search', async () => {
        await searchText(searchData.searchInputData_USElectrical.keyword, true);
        await _search.ClickClearButton();

        expect(await _search.ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
    });

    it('should takeoff and item and click cancel', async () => {
        await _searchItemHelper.searchAndAddTakeoffItem(searchData.searchInputData_USElectrical.keyword, 2);
        await _search.CancelTakeoffItem();
    });


    afterAll(async () => {
        await new EstimatesHelper().DeleteEstimate(_estimate.EstimateName);
      });
  });
});