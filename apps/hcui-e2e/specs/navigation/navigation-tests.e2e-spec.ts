import { browser } from 'protractor/built';
import { CustomerHelper } from '../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../common/helpers/estimates/estimates.helper';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { estimateUK, estimateSwissGerman, estimateUS } from '../../common/data-setup/estimates/create-estimate.data';
import { NameHandler } from '../../common/handlers/name-handler';
import { EstimateTakeoffPage } from '../../page-models/estimates/takeoff/estimate-takeoff.page';
import { FavoritesListPage } from '../../page-models/item-manager/favorites-lists/favorite-list.page';

describe('Custom item in full screen takeoff', () => {
  const _customerHelper = new CustomerHelper();
  const _estimatesHelper = new EstimatesHelper();
  const _headerPage = new HeaderPage();
  const _navigationHelper = new NavigationHelper();
  const _nameHandler = new NameHandler();
  const _estimateTakeoffPage = new EstimateTakeoffPage();
  const _favoritesListPage = new FavoritesListPage();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  describe('Swiss Company - Navigation Tests for estimates without drawing', () => {
    const testEstimate = _nameHandler.generateUniqueName(estimateSwissGerman, 'Swiss - NavigationTests', 'NavigationTestsId');
    beforeAll(async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
      await _estimatesHelper.createNewEstimate(testEstimate);
    });

    it('verify navigation to drawings for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToDrawings();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });

    it('verify navigation to takeoff for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToTakeoff();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/audit-trail');
      await _estimateTakeoffPage.clickFavouritesButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/favorites');
      await _estimateTakeoffPage.clickSearchButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/search');
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/custom-item');
    });

    it('verify navigation to summary for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToSummary();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/summary');
    });

    it('verify navigation to closeout - labor for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToCloseout();
      await _navigationHelper.NavigateToLabor();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/labor');
    });

    it('verify navigation to closeout - rental equipment for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToRentalEquipment();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/rental-equipment');
    });

    it('verify navigation to closeout - general expenses for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToGeneralExpenses();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/general-expenses');
    });

    it('verify navigation to closeout - sub contractors for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToSubContractors();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/sub-contractors');
    });

    it('verify navigation to closeout - final pricing for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToFinalPricing();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/final-pricing');
    });

    it('verify navigation to my content', async () => {
      await _navigationHelper.NavigateToMyContent();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/mycontent');
    });

    it('verify navigation to favourites list', async () => {
      await _favoritesListPage.ClickFavoritesListsLink();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/mycontent/favorites');
    });

    it('verify navigation to contacts', async () => {
      await _navigationHelper.NavigateToContacts();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/contacts');
    });

    it('verify navigation to estimates', async () => {
      await _navigationHelper.NavigateToEstimates();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
    });

    afterAll(async () => {
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  });

 describe('UK Company - Navigation Tests for estimates without drawing', () => {
    const testEstimate = _nameHandler.generateUniqueName(estimateUK, 'UK - NavigationTests', 'NavigationTestsId');
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
      await _estimatesHelper.createNewEstimate(testEstimate);
    }); 

    it('verify navigation to drawings for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToDrawings();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });

    it('verify navigation to takeoff for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToTakeoff();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/audit-trail');
      await _estimateTakeoffPage.clickFavouritesButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/favorites');
      await _estimateTakeoffPage.clickSearchButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/search');
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/custom-item');
    });

    it('verify navigation to summary for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToSummary();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/summary');
    });

    it('verify navigation to closeout - labor for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToCloseout();
      await _navigationHelper.NavigateToLabor();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/labor');
    });

    it('verify navigation to closeout - rental equipment for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToRentalEquipment();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/rental-equipment');
    });

    it('verify navigation to closeout - general expenses for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToGeneralExpenses();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/general-expenses');
    });

    it('verify navigation to closeout - sub contractors for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToSubContractors();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/sub-contractors');
    });

    it('verify navigation to closeout - final pricing for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToFinalPricing();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/final-pricing');
    });

    it('verify navigation to my content', async () => {
      await _navigationHelper.NavigateToMyContent();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/mycontent');
    });

    it('verify navigation to favourites list', async () => {
      await _favoritesListPage.ClickFavoritesListsLink();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/mycontent/favorites');
    });

    it('verify navigation to contacts', async () => {
      await _navigationHelper.NavigateToContacts();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/contacts');
    });

    it('verify navigation to estimates', async () => {
      await _navigationHelper.NavigateToEstimates();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
    });

    afterAll(async () => {
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  }); 

  describe('US Electrical Company - Navigation Tests for estimates without drawing', () => {
    const testEstimate = _nameHandler.generateUniqueName(estimateUS, 'US-Electrical NavigationTests', 'NavigationTestsId');
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _estimatesHelper.createNewEstimate(testEstimate);
    });

    it('verify navigation to drawings for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToDrawings();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });

    it('verify navigation to takeoff for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToTakeoff();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/audit-trail');
      await _estimateTakeoffPage.clickFavouritesButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/favorites');
      await _estimateTakeoffPage.clickSearchButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/search');
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/custom-item');
    });

    it('verify navigation to summary for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToSummary();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/summary');
    });

    it('verify navigation to closeout - labor for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToCloseout();
      await _navigationHelper.NavigateToLabor();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/labor');
    });

    it('verify navigation to closeout - rental equipment for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToRentalEquipment();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/rental-equipment');
    });

    it('verify navigation to closeout - general expenses for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToGeneralExpenses();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/general-expenses');
    });

    it('verify navigation to closeout - sub contractors for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToSubContractors();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/sub-contractors');
    });

    it('verify navigation to closeout - final pricing for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToFinalPricing();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/final-pricing');
    });

    it('verify navigation to my content', async () => {
      await _navigationHelper.NavigateToMyContent();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/mycontent');
    });

    it('verify navigation to favourites list', async () => {
      await _favoritesListPage.ClickFavoritesListsLink();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/mycontent/favorites');
    });

    it('verify navigation to contacts', async () => {
      await _navigationHelper.NavigateToContacts();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/contacts');
    });

    it('verify navigation to estimates', async () => {
      await _navigationHelper.NavigateToEstimates();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
    });

    afterAll(async () => {
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  });

  describe('US Mechanical Company - Navigation Tests for estimates without drawing', () => {
    const testEstimate = _nameHandler.generateUniqueName(estimateUS, 'US-Mechanical NavigationTests', 'NavigationTestsId');
    beforeAll(async () => {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _estimatesHelper.createNewEstimate(testEstimate);
    });

    it('verify navigation to drawings for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToDrawings();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });

    it('verify navigation to takeoff for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToTakeoff();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/audit-trail');
      await _estimateTakeoffPage.clickFavouritesButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/favorites');
      await _estimateTakeoffPage.clickSearchButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/search');
      await _estimateTakeoffPage.clickCustomItemButton();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-takeoff/custom-item');
    });

    it('verify navigation to summary for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToSummary();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/summary');
    });

    it('verify navigation to closeout - labor for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToCloseout();
      await _navigationHelper.NavigateToLabor();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/labor');
    });

    it('verify navigation to closeout - rental equipment for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToRentalEquipment();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/rental-equipment');
    });

    it('verify navigation to closeout - general expenses for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToGeneralExpenses();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/general-expenses');
    });

    it('verify navigation to closeout - sub contractors for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToSubContractors();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/sub-contractors');
    });

    it('verify navigation to closeout - final pricing for an estimate without drawings', async () => {
      await _navigationHelper.NavigateToFinalPricing();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimate-closeout/final-pricing');
    });

    it('verify navigation to my content', async () => {
      await _navigationHelper.NavigateToMyContent();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/mycontent');
    });

    it('verify navigation to favourites list', async () => {
      await _favoritesListPage.ClickFavoritesListsLink();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/mycontent/favorites');
    });

    it('verify navigation to contacts', async () => {
      await _navigationHelper.NavigateToContacts();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/contacts');
    });

    it('verify navigation to estimates', async () => {
      await _navigationHelper.NavigateToEstimates();
      await browser.sleep(2500);
      expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
    });

    afterAll(async () => {
      await _estimatesHelper.DeleteEstimate(testEstimate.estimateName);
    });
  });   
});
