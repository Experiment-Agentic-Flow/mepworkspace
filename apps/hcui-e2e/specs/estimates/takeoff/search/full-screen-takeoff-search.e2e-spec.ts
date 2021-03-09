import { browser } from "protractor";
import { EstimatesHelper } from "../../../../common/helpers/estimates/estimates.helper";
import { estimateUS, estimateUK, estimateSwissFrench } from "../../../../common/data-setup/estimates/create-estimate.data";
import { CustomerHelper } from "../../../../common/helpers/common/customer.helper";
import { NavigationHelper } from "../../../../common/helpers/common/navigation.helper";
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import { NameHandler } from "../../../../common/handlers/name-handler";
import { CompanySettingsHelper } from "../../../../common/helpers/company-settings/company-settings.helper";
import { DrawingsPage } from "../../../../page-models/estimates/estimate-setup/drawings.page";
import { SearchPage } from '../../../../page-models/estimates/takeoff/search.page';
import { searchData } from "../../../../common/data-setup/estimates/takeoff/search.data";
import { SearchItemHelper } from "../../../../common/helpers/estimates/takeoff/search-item.helper";
import { searchText } from "../../../../src/libs/takeoff-ticksheet/content-search/utils/content-search.util";
import { SearchItem, SearchItemUS } from "../../../../common/data-setup/estimates/takeoff/search.data";
import { TakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/search/takeoff-item-slider.page";
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { AuditTrailPage } from "../../../../page-models/estimates/takeoff/audit-trail/audit-trail.page";
import { FullscreenTakeoff } from "../../../../src/libs/fullscreen-takeoff/pages/fullscreen-takeoff.page";
import { NavigationMenuPage } from "../../../../src/libs/takeoff-ticksheet/pages/navigation-menu.page";
import { ItemManagerHelper } from "../../../../common/helpers/item-manager/item-manager.helper";
import * as CustomItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import { navigateToFullscreenTakeoffPage } from "../../../../src/libs/common/utils/navigation-helper.util";

describe('Full screen takeoff, Search', () => {
  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().LogonToSite(
        browser.params.regionLogin.email,
        browser.params.regionLogin.password
      );
    } else {
      await new NavigationHelper().DirectlyTo(PagesResources.Customers);
    }
  });

  describe('UK Company - Full screen takeoff, Search', () => {
    const estimateName = new NameHandler().generateUniqueName(estimateUK, 'Search-NewFullscreenTakeoff', 'Search-NewFullscreenTakeoffId');
    beforeAll(async () => {
      await new NavigationHelper().DirectlyTo(PagesResources.Customers);
        await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UK_Company);
        await new EstimatesHelper().createNewEstimate(estimateName);
        await new DrawingsPage().ClickNextBeginTakeoffButton();
    });

    it('should page be loaded', async () => {
        await new SearchPage().hasPageLoaded();
    });

    it('should click on search icon without any keyword', async () => {
        await searchText('', false);

        expect(await new SearchPage().returnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
    });

    it('should make an invalid search', async () => {
        await searchText(searchData.keywords.invalidKeyword, false);

        expect(await new SearchPage().returnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
    });

    it('should make an valid search and clear search', async () => {
        await searchText(searchData.keywords.validKeyword, true);
        await new SearchPage().clickClearButton();

        expect(await new SearchPage().returnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
    });

    it('should takeoff and item and click cancel', async () => {
        await new SearchItemHelper().searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItem.Quantity);

        await browser.sleep(2000);
        expect(await new TakeoffItemSliderPage().cancelTakeoffItemSlider()).toBeFalsy();
    });

    //These tests are commented because for Price and Labor tables the selector data-test-field
    //is missing from Price/Labor unit cells, it is created a task to add that selector and update the tests

    // it('should check cells values from Price table', async () => {
    //     await _search.ClickClearButton();
    //     await _searchItemHelper.searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItem.Quantity);
    //     await browser.sleep(5000);
    //     const cellValuesForPriceTable = await new TakeoffItemSliderPage().gridPrice.getAllCellValuesForRow(1);
    //     expect(cellValuesForPriceTable).toEqual([
    //       SearchItem.Price,
    //       SearchItem.PriceTabPricePerLaborUnit,
    //       SearchItem.TotalPrice,
    //   ]);
    // });

    //   it('should check cells values from Labor table', async () => {
    //     await _search.ClickClearButton();
    //     await _searchItemHelper.searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItem.Quantity);
    //     await browser.sleep(5000);
    //     const cellValuesForLaborTable = await new TakeoffItemSliderPage().gridLabor.getAllCellValuesForRow(1);
    //     expect(cellValuesForLaborTable).toEqual([
    //       SearchItem.Labor,
    //       SearchItem.PriceTabPricePerLaborUnit,
    //       SearchItem.TotalLabor
    //   ]);
    // });

      it('should commit an item', async () => {
        await new SearchPage().clickClearButton();
        await new SearchItemHelper().searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItem.Quantity);

        await browser.sleep(2000);
        expect(await new TakeoffItemSliderPage().commitTakeoffItemSlider()).toBeFalsy();
      });

      it('should check that commited item is the first item in the audit trail grid', async () => {
        await browser.sleep(2000);
        await new EstimateTakeoffPage().clickAuditTrailButton();
        await browser.sleep(5000);
        const cellValuesForRow = await new AuditTrailPage().gridUK.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
              SearchItem.CatalogNumber,
              SearchItem.ItemDescription,
              SearchItem.Size,
              SearchItem.Quantity,
              SearchItem.Price,
              SearchItem.DiscountMultiplier,
              SearchItem.NetPrice,
              SearchItem.Labor,
              SearchItem.PriceLaborUnit,
              SearchItem.TotalPrice,
              SearchItem.TotalLabor
            ]);
      });

      it('should the keyword from search be retained when switching to another icon', async () => {
        await new EstimateTakeoffPage().clickTakeoffSearchButton();

        expect(await new FullscreenTakeoff().getSearchInputText()).toContain(searchData.keywords.validKeyword);
      });

      it('should the keyword not be retained when switching to another screen (outside of fullscren takeoff)', async () => {
        await new EstimateTakeoffPage().clickNextSummaryButton();
        await new NavigationMenuPage().clickTakeoffLink();

        expect(await new FullscreenTakeoff().getSearchInputText()).not.toContain(searchData.keywords.validKeyword);
      });

      it('should commit a custom item list to audit trail', async () => {
        await new HeaderPage().ClickUserSettings();
        await new HeaderPage().ClickItemManagerLink();
        await browser.sleep(1000);
        await new ItemManagerHelper().CreateCustomItem(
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
        await browser.sleep(1000);
        await navigateToFullscreenTakeoffPage();
        await new EstimateTakeoffPage().clickTakeoffSearchButton();

        await new SearchPage().ClickContentSourcesDropdownArrow();
        await browser.sleep(1000);
        await new SearchPage().ClickItemLibraryContent();
        await browser.sleep(1000);
        await new SearchItemHelper().searchAndAddTakeoffItem(CustomItemListsResources.ItemDescription, 1, SearchItem.Quantity);
        await new TakeoffItemSliderPage().commitTakeoffItemSlider();
        await browser.sleep(2000);
        await new EstimateTakeoffPage().clickAuditTrailButton();
        const cellValuesForRow = await new AuditTrailPage().gridUK.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
              CustomItemListsResources.EmptyCustomItemCatalogNumber,
              CustomItemListsResources.ItemDescription,
              CustomItemListsResources.CustomItemEmptySize,
              CustomItemListsResources.Quantity_1,
              CustomItemListsResources.Price,
              CustomItemListsResources.DiscountMultiplier,
              CustomItemListsResources.NetPrice,
              CustomItemListsResources.Labor,
              CustomItemListsResources.PriceLaborUnit,
              CustomItemListsResources.TotalPrice,
              CustomItemListsResources.TotalLabor,
            ]);
      });

      afterAll(async ()=>{
        await new EstimatesHelper().DeleteEstimate(estimateName.estimateName);
      })
    });

    describe('Swiss Company - Full screen takeoff, Search', () => {
      const estimateName = new NameHandler().generateUniqueName(estimateSwissFrench, 'Search-NewFullscreenTakeoff', 'Search-NewFullscreenTakeoffId');
      beforeAll(async () => {
        await new NavigationHelper().DirectlyTo(PagesResources.Customers);
          await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.Swiss_Company);
          await new EstimatesHelper().createNewEstimate(estimateName);
          await new DrawingsPage().ClickNextBeginTakeoffButton();
      });
  
      it('should page be loaded', async () => {
        await new SearchPage().hasPageLoaded();
    });

    it('should click on search icon without any keyword', async () => {
        await searchText('', false);

        expect(await new SearchPage().returnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
    });

    it('should make an invalid search', async () => {
        await searchText(searchData.keywords.invalidKeyword, false);

        expect(await new SearchPage().returnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
    });

    it('should make an valid search and clear search', async () => {
        await searchText(searchData.keywords.validKeyword, true);
        await new SearchPage().clickClearButton();

        expect(await new SearchPage().returnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
    });

    it('should takeoff and item and click cancel', async () => {
        await new SearchItemHelper().searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItem.Quantity);

        await browser.sleep(2000);
        expect(await new TakeoffItemSliderPage().cancelTakeoffItemSlider()).toBeFalsy();
    });

    //These tests are commented because for Price and Labor tables the selector data-test-field
    //is missing from Price/Labor unit cells, it is created a task to add that selector and update the tests

    // it('should check cells values from Price table', async () => {
    //     await _search.ClickClearButton();
    //     await _searchItemHelper.searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItem.Quantity);
    //     await browser.sleep(5000);
    //     const cellValuesForPriceTable = await new TakeoffItemSliderPage().gridPrice.getAllCellValuesForRow(1);
    //     expect(cellValuesForPriceTable).toEqual([
    //       SearchItem.Price,
    //       SearchItem.PriceTabPricePerLaborUnit,
    //       SearchItem.TotalPrice,
    //   ]);
    // });

    //   it('should check cells values from Labor table', async () => {
    //     await _search.ClickClearButton();
    //     await _searchItemHelper.searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItem.Quantity);
    //     await browser.sleep(5000);
    //     const cellValuesForLaborTable = await new TakeoffItemSliderPage().gridLabor.getAllCellValuesForRow(1);
    //     expect(cellValuesForLaborTable).toEqual([
    //       SearchItem.Labor,
    //       SearchItem.PriceTabPricePerLaborUnit,
    //       SearchItem.TotalLabor
    //   ]);
    // });

      it('should commit an item', async () => {
        await new SearchPage().clickClearButton();
        await new SearchItemHelper().searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItem.Quantity);

        await browser.sleep(2000);
        expect(await new TakeoffItemSliderPage().commitTakeoffItemSlider()).toBeFalsy();
      });

      it('should check that commited item is the first item in the audit trail grid', async () => {
        await browser.sleep(2000);
        await new EstimateTakeoffPage().clickAuditTrailButton();
        await browser.sleep(5000);
        const cellValuesForRow = await new AuditTrailPage().gridSwiss.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
              SearchItem.CatalogNumber,
              SearchItem.ItemDescription,
              SearchItem.Quantity,
              SearchItem.Price,
              SearchItem.DiscountMultiplier,
              SearchItem.NetPrice,
              SearchItem.Labor,
              SearchItem.PriceLaborUnit,
              SearchItem.TotalPrice,
              SearchItem.TotalLabor
            ]);
      });

      it('should the keyword from search be retained when switching to another icon', async () => {
        await new EstimateTakeoffPage().clickTakeoffSearchButton();

        expect(await new FullscreenTakeoff().getSearchInputText()).toContain(searchData.keywords.validKeyword);
      });

      it('should the keyword not be retained when switching to another screen (outside of fullscren takeoff)', async () => {
        await new EstimateTakeoffPage().clickNextSummaryButton();
        await new NavigationMenuPage().clickTakeoffLink();

        expect(await new FullscreenTakeoff().getSearchInputText()).not.toContain(searchData.keywords.validKeyword);
      });

      it('should commit a custom item list to audit trail', async () => {
        await new HeaderPage().ClickUserSettings();
        await new HeaderPage().ClickItemManagerLink();
        await browser.sleep(1000);
        await new ItemManagerHelper().CreateCustomItem(
          CompanySettingsResources.Swiss_Company,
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
        await browser.sleep(1000);
        await navigateToFullscreenTakeoffPage();
        await new EstimateTakeoffPage().clickTakeoffSearchButton();

        await new SearchPage().ClickContentSourcesDropdownArrow();
        await browser.sleep(1000);
        await new SearchPage().ClickItemLibraryContent();
        await browser.sleep(1000);
        await new SearchItemHelper().searchAndAddTakeoffItem(CustomItemListsResources.ItemDescription, 1, SearchItem.Quantity);
        await new TakeoffItemSliderPage().commitTakeoffItemSlider();
        await browser.sleep(2000);
        await new EstimateTakeoffPage().clickAuditTrailButton();
        const cellValuesForRow = await new AuditTrailPage().gridSwiss.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
              CustomItemListsResources.EmptyCustomItemCatalogNumber,
              CustomItemListsResources.ItemDescription,
              CustomItemListsResources.Quantity_1,
              CustomItemListsResources.Price,
              CustomItemListsResources.DiscountMultiplier,
              CustomItemListsResources.NetPrice,
              CustomItemListsResources.Labor,
              CustomItemListsResources.PriceLaborUnit,
              CustomItemListsResources.TotalPrice,
              CustomItemListsResources.TotalLabor,
            ]);
      });
  
        afterAll(async ()=>{
          await new EstimatesHelper().DeleteEstimate(estimateName.estimateName);
        })
      });

      describe('US Company - Full screen takeoff, Search', () => {
        const estimateName = new NameHandler().generateUniqueName(estimateUS, 'Search-NewFullscreenTakeoff', 'Search-NewFullscreenTakeoffId');
        beforeAll(async () => {
          await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.US_Company);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(estimateName);
            await new DrawingsPage().ClickNextBeginTakeoffButton();
        });
    
        it('should page be loaded', async () => {
          await new SearchPage().hasPageLoaded();
      });
  
      it('should click on search icon without any keyword', async () => {
          await searchText('', false);
  
          expect(await new SearchPage().returnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
      });
  
      it('should make an invalid search', async () => {
          await searchText(searchData.keywords.invalidKeyword, false);
  
          expect(await new SearchPage().returnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
      });
  
      it('should make an valid search and clear search', async () => {
          await searchText(searchData.keywords.validKeyword, true);
          await new SearchPage().clickClearButton();
  
          expect(await new SearchPage().returnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
      });
  
      it('should takeoff and item and click cancel', async () => {
          await new SearchItemHelper().searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItemUS.Quantity);
  
          await browser.sleep(2000);
          expect(await new TakeoffItemSliderPage().cancelTakeoffItemSlider()).toBeFalsy();
      });
  
    //These tests are commented because for Price and Labor tables the selector data-test-field
    //is missing from Price/Labor unit cells, it is created a task to add that selector and update the tests

      // it('should check cells values from Price table', async () => {
      //     await _search.ClickClearButton();
      //     await _searchItemHelper.searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItem.Quantity);
      //     await browser.sleep(5000);
      //     const cellValuesForPriceTable = await new TakeoffItemSliderPage().gridPrice.getAllCellValuesForRow(1);
      //     expect(cellValuesForPriceTable).toEqual([
      //       SearchItem.Price,
      //       SearchItem.PriceTabPricePerLaborUnit,
      //       SearchItem.TotalPrice,
      //   ]);
      // });
  
      //   it('should check cells values from Labor table', async () => {
      //     await _search.ClickClearButton();
      //     await _searchItemHelper.searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItem.Quantity);
      //     await browser.sleep(5000);
      //     const cellValuesForLaborTable = await new TakeoffItemSliderPage().gridLabor.getAllCellValuesForRow(1);
      //     expect(cellValuesForLaborTable).toEqual([
      //       SearchItem.Labor,
      //       SearchItem.PriceTabPricePerLaborUnit,
      //       SearchItem.TotalLabor
      //   ]);
      // });
  
        it('should commit an item', async () => {
          await new SearchPage().clickClearButton();
          await new SearchItemHelper().searchAndAddTakeoffItem(searchData.keywords.validKeyword, 1, SearchItemUS.Quantity);
  
          await browser.sleep(2000);
          expect(await new TakeoffItemSliderPage().commitTakeoffItemSlider()).toBeFalsy();
        });
  
        it('should check that commited item is the first item in the audit trail grid', async () => {
          await browser.sleep(2000);
          await new EstimateTakeoffPage().clickAuditTrailButton();
          await browser.sleep(5000);
          const cellValuesForRow = await new AuditTrailPage().gridUSElectrical.getAllCellValuesForRow(1);
              expect(cellValuesForRow).toEqual([
                SearchItemUS.CatalogNumber,
                SearchItemUS.ItemDescription,
                SearchItemUS.Size,
                SearchItemUS.Quantity,
                SearchItemUS.Price,
                SearchItemUS.DiscountMultiplier,
                SearchItemUS.NetPrice,
                SearchItemUS.Labor,
                SearchItemUS.PriceLaborUnit,
                SearchItemUS.TotalPrice,
                SearchItemUS.TotalLabor
              ]);
        });
  
        it('should the keyword from search be retained when switching to another icon', async () => {
          await new EstimateTakeoffPage().clickTakeoffSearchButton();
  
          expect(await new FullscreenTakeoff().getSearchInputText()).toContain(searchData.keywords.validKeyword);
        });
  
        it('should the keyword not be retained when switching to another screen (outside of fullscren takeoff)', async () => {
          await new EstimateTakeoffPage().clickNextSummaryButton();
          await new NavigationMenuPage().clickTakeoffLink();
  
          expect(await new FullscreenTakeoff().getSearchInputText()).not.toContain(searchData.keywords.validKeyword);
        });
  
        it('should commit a custom item list to audit trail', async () => {
          await new HeaderPage().ClickUserSettings();
          await new HeaderPage().ClickItemManagerLink();
          await browser.sleep(1000);
          await new ItemManagerHelper().CreateCustomItem(
            CompanySettingsResources.US_Company,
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
          await browser.sleep(1000);
          await navigateToFullscreenTakeoffPage();
          await new EstimateTakeoffPage().clickTakeoffSearchButton();
  
          await new SearchPage().ClickContentSourcesDropdownArrow();
          await browser.sleep(1000);
          await new SearchPage().ClickItemLibraryContentThrid();
          await browser.sleep(1000);
          await new SearchItemHelper().searchAndAddTakeoffItem(CustomItemListsResources.ItemDescription, 1, SearchItem.Quantity);
          await new TakeoffItemSliderPage().commitTakeoffItemSlider();
          await browser.sleep(2000);
          await new EstimateTakeoffPage().clickAuditTrailButton();
          const cellValuesForRow = await new AuditTrailPage().gridUSElectrical.getAllCellValuesForRow(1);
              expect(cellValuesForRow).toEqual([
                CustomItemListsResources.EmptyCustomItemCatalogNumber,
                CustomItemListsResources.ItemDescription,
                CustomItemListsResources.CustomItemEmptySize,
                CustomItemListsResources.Quantity_1,
                CustomItemListsResources.Price,
                CustomItemListsResources.DiscountMultiplier,
                CustomItemListsResources.NetPrice,
                CustomItemListsResources.Labor,
                CustomItemListsResources.PriceLaborUnit,
                CustomItemListsResources.TotalPrice,
                CustomItemListsResources.TotalLabor,
              ]);
        });
    
          afterAll(async ()=>{
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Mechanical);
            await new EstimatesHelper().DeleteEstimate(estimateName.estimateName);
          })
        });
  });