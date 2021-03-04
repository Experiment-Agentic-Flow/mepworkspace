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
import { searchData } from "../../../../common/data-setup/estimates/takeoff/search.data";
import { EventHandler } from '../../../../common/handlers/event-handler';
import { SearchItemHelper } from "../../../../common/helpers/estimates/takeoff/search-item.helper";
import { protractor } from "protractor/built/ptor";
import { searchAndAddTakeoffItem, searchText } from "../../../../src/libs/takeoff-ticksheet/content-search/utils/content-search.util";
import { BrowserStack } from "protractor/built/driverProviders";
import { UKSearchItem } from "../../../../common/data-setup/estimates/takeoff/search.data";
import { TakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/search/takeoff-item-slider.page";
import { CreateAndAddTakeoffItemPage } from "../../../../page-models/estimates/takeoff/create-add-takeoff-item.page";
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { AuditTrailPage } from "../../../../page-models/estimates/takeoff/audit-trail/audit-trail.page";
import { FullscreenTakeoff } from "../../../../src/libs/fullscreen-takeoff/pages/fullscreen-takeoff.page";
import { NavigationMenuPage } from "../../../../src/libs/takeoff-ticksheet/pages/navigation-menu.page";
import { ItemManagerHelper } from "../../../../common/helpers/item-manager/item-manager.helper";
import { ItemManagerPage } from "../../../../page-models/item-manager/item-manager.page";
import { ModalHelper } from "../../../../common/helpers/item-manager/modal.helper";
import * as CustomItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import { navigateToFullscreenTakeoffPage } from "../../../../src/libs/common/utils/navigation-helper.util";

describe('Test - Search', () => {
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _navigationHelper = new NavigationHelper();
  const _search = new SearchPage();
  const _searchItemHelper = new SearchItemHelper();
  const _takeoffItemSlider = new TakeoffItemSliderPage();
  const estimateTakeoff = new EstimateTakeoffPage();
  const fullscreenTakeoff = new FullscreenTakeoff();
  const navigationMenuPage = new NavigationMenuPage();
  const _headerPage = new HeaderPage();
  const _itemManagerHelper = new ItemManagerHelper();
  const _modalHelper = new ModalHelper();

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
        await searchText(searchData.keywords.invalidKeyword, false);

        expect(await _search.ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
    });

    it('should make an valid search and clear search', async () => {
        await searchText(searchData.keywords.validKeyword, true);
        await _search.ClickClearButton();

        expect(await _search.ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
    });

    it('should takeoff and item and click cancel', async () => {
        await _searchItemHelper.searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, UKSearchItem.Quantity);

        expect(await _takeoffItemSlider.cancelTakeoffItemSlider()).toBeFalsy();
    });

    // it('should check cells values from Price table', async () => {
    //     await _search.ClickClearButton();
    //     await _searchItemHelper.searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, UKSearchItem.Quantity);
    //     const cellValuesForPriceTable = await new TakeoffItemSliderPage().gridPrice.getAllCellValuesForRow(1);
    //     //await browser.sleep(2000);
    //     expect(cellValuesForPriceTable).toEqual([
    //       UKSearchItem.Price,
    //       UKSearchItem.PriceTabPricePerLaborUnit,
    //       UKSearchItem.TotalPrice,
    //   ]);
    // });

    //   it('should check cells values from Labor table', async () => {
    //     await _search.ClickClearButton();
    //     await _searchItemHelper.searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, UKSearchItem.Quantity);
    //     const cellValuesForLaborTable = await new TakeoffItemSliderPage().gridLabor.getAllCellValuesForRow(1);
    //     //await browser.sleep(2000);
    //     expect(cellValuesForLaborTable).toEqual([
    //       UKSearchItem.Labor,
    //       UKSearchItem.PriceTabPricePerLaborUnit,
    //       UKSearchItem.TotalLabor
    //   ]);
    // });

      it('should commit an item', async () => {
        await _search.ClickClearButton();
        await _searchItemHelper.searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, UKSearchItem.Quantity);

        expect(await new TakeoffItemSliderPage().commitTakeoffItemSlider()).toBeFalsy();
      });

      it('should check that commited item is the first item in the audit trail grid', async () => {
        await new EstimateTakeoffPage().clickAuditTrailButton();
        await browser.sleep(10000);
        const cellValuesForRow = await new AuditTrailPage().grid.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
              UKSearchItem.CatalogNumber,
              UKSearchItem.ItemDescription,
              UKSearchItem.Size,
              UKSearchItem.Quantity,
              UKSearchItem.Price,
              UKSearchItem.DiscountMultiplier,
              UKSearchItem.NetPrice,
              UKSearchItem.Labor,
              UKSearchItem.PriceLaborUnit,
              UKSearchItem.TotalPrice,
              UKSearchItem.TotalLabor
            ]);
      });

      it('should the keyword from search be retained when switching to another icon', async () => {
        await new EstimateTakeoffPage().clickTakeoffSearchButton();

        expect(await fullscreenTakeoff.getSearchInputText()).toContain(searchData.keywords.validKeyword);
      });

      it('should the keyword not be retained when switching to another screen (outside of fullscren takeoff)', async () => {
        await new EstimateTakeoffPage().clickNextSummaryButton();
        await new NavigationMenuPage().clickTakeoffLink();

        expect(await fullscreenTakeoff.getSearchInputText()).not.toContain(searchData.keywords.validKeyword);
      });

      it('should commit a custom item list to audit trail', async () => {
        await _headerPage.ClickUserSettings();
        await _headerPage.ClickItemManagerLink();
        await _itemManagerHelper.DisplayAddNewItemListModal();
        await _modalHelper.AddNewItemList(CustomItemListsResources.ItemList);
        await _itemManagerHelper.CreateCustomItem(
          CompanySettingsResources.UK_Company,
          CustomItemListsResources.ItemDescription,
          CustomItemListsResources.Price,
          CustomItemListsResources.Labor,
          CustomItemListsResources.PriceLaborUnit,
          CustomItemListsResources.SizeOne,
          CustomItemListsResources.SizeTwo,
          CustomItemListsResources.SizeThree,
          CustomItemListsResources.Material,
          CustomItemListsResources.ItemType,
          CustomItemListsResources.Manufacturer,
          CustomItemListsResources.LengthBased
        );
        await browser.sleep(2000);
        await navigateToFullscreenTakeoffPage();
        await new EstimateTakeoffPage().clickTakeoffSearchButton();

        await _search.ClickContentSourcesDropdownArrow();
        await browser.sleep(1000);
        await _search.ClickItemLibraryContent();
        await browser.sleep(1000);
        // await _search.EnterValueInTypeHereToSearchTextbox(CustomItemListsResources.ItemDescription);
        // await browser.sleep(5000);
        // await _search.ClickSearchButton();
        // await browser.sleep(5000);
        // await _search.ClickFirstItemReturnedFromSearch();
        await _searchItemHelper.searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, UKSearchItem.Quantity);
        await new TakeoffItemSliderPage().commitTakeoffItemSlider();
        await new EstimateTakeoffPage().clickAuditTrailButton();
        // const cellValuesForRow = await new AuditTrailPage().grid.getAllCellValuesForRow(1);
        //     expect(cellValuesForRow).toEqual([
        //       CustomItemListsResources.ItemDescription,
        //       CustomItemListsResources.Price,
        //       CustomItemListsResources.Labor,
        //       CustomItemListsResources.PriceLaborUnit,
        //       CustomItemListsResources.SizeOne,
        //     ]);
      });
    });


    afterAll(async () => {
      await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Mechanical);
      //await new EstimatesHelper().DeleteEstimate(EstimateName.EstimateName);
    });
  });