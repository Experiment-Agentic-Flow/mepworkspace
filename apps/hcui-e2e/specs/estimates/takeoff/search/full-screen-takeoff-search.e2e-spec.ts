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
import { searchData, SearchItemUSMechanical } from "../../../../common/data-setup/estimates/takeoff/search.data";
import { SearchItemHelper } from "../../../../common/helpers/estimates/takeoff/search-item.helper";
import { SearchItemUK, SearchItemCH, SearchItemUSElectrical } from "../../../../common/data-setup/estimates/takeoff/search.data";
import { TakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/search/takeoff-item-slider.page";
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { AuditTrailPage } from "../../../../page-models/estimates/takeoff/audit-trail/audit-trail.page";
import { ItemManagerHelper } from "../../../../common/helpers/item-manager/item-manager.helper";
import * as CustomItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';

describe('Full screen takeoff, Search', () => {
    beforeAll(async () => {
        if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
            await new NavigationHelper().LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
        } else {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
        }
    });

    describe('UK Company - Full screen takeoff, Search', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'Search-NewFullscreenTakeoff', 'Search-NewFullscreenTakeoffId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UK_Company);
            await browser.sleep(2500);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingsPage().ClickNextBeginTakeoffButton();
            await new EstimateTakeoffPage().clickSearchButton();
        });

        it('should page be loaded', async () => {
            await new SearchPage().HasPageLoaded();
        });

        it('should click on search icon without any keyword', async () => {
            await new SearchItemHelper().SearchText('', false);

            expect(await new SearchPage().ReturnBeginSearchTitle()).toBe(searchData.defaultTextMessages.beginYourSearchTitle);
        });

        it('should make an invalid search', async () => {
            await new SearchItemHelper().SearchText(searchData.keywords.invalidKeyword, false);

            expect(await new SearchPage().ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
        });

        it('should make an valid search and clear search', async () => {
            await new SearchItemHelper().SearchText(SearchItemUK.CatalogNumber, true);
            await new SearchPage().ClickClearButton();

            expect(await new SearchPage().ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
        });

        it('should takeoff and item and click cancel', async () => {
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUK.CatalogNumber, 1, SearchItemUK.Quantity);

            await browser.sleep(2000);
            expect(await new TakeoffItemSliderPage().CheckThatCancelButtonIsNotDisplayed()).toBeFalsy();
        });

        it('should check cells values from Price table', async () => {
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUK.CatalogNumber, 1, SearchItemUK.Quantity);
            await browser.sleep(5000);
            const cellValuesForPriceTable = await new TakeoffItemSliderPage().gridUKPrice.getAllCellValuesForTablesWithInput(1);
            expect(cellValuesForPriceTable).toEqual([
                SearchItemUK.Price,
                SearchItemUK.PriceTabPricePerLaborUnit,
                SearchItemUK.TotalPrice,
            ]);
        });

        it('should check cells values from Labor table', async () => {
            await new TakeoffItemSliderPage().ClickCancelButton();
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUK.CatalogNumber, 1, SearchItemUK.Quantity);
            await browser.sleep(5000);
            const cellValuesForLaborTable = await new TakeoffItemSliderPage().gridUKLabor.getAllCellValuesForTablesWithInput(1);
            expect(cellValuesForLaborTable).toEqual([
                SearchItemUK.Labor,
                SearchItemUK.PriceTabPricePerLaborUnit,
                SearchItemUK.TotalLabor
            ]);
        });

        it('should commit an item', async () => {
            await new TakeoffItemSliderPage().ClickCancelButton();
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUK.CatalogNumber, 1, SearchItemUK.Quantity);

            await browser.sleep(2000);
            expect(await new TakeoffItemSliderPage().CheckThatCommitButtonIsNotDisplayed()).toBeFalsy();
        });

        it('should check that commited item is the first item in the audit trail grid', async () => {
            await new EstimateTakeoffPage().clickAuditTrailButton();
            await browser.sleep(5000);
            const cellValuesForRow = await new AuditTrailPage().gridUK.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
                SearchItemUK.Catalog,
                SearchItemUK.CatalogNumber,
                SearchItemUK.ItemDescription,
                SearchItemUK.Size,
                SearchItemUK.WorkBreakdown,
                SearchItemUK.Quantity,
                SearchItemUK.Price,
                SearchItemUK.DiscountMultiplier,
                SearchItemUK.NetPrice,
                SearchItemUK.Labor,
                SearchItemUK.PriceLaborUnit,
                SearchItemUK.TotalPrice,
                SearchItemUK.TotalLabor
            ]);
        });

        it('should commit a custom item list to audit trail', async () => {
            await browser.sleep(2000);
            await new ItemManagerHelper().NavigateToMyContent();
            await new ItemManagerHelper().CreateItemList(CustomItemListsResources.CustomItemList2);
            await new ItemManagerHelper().CreateCustomItem(
                CompanySettingsResources.UK_Company,
                CustomItemListsResources.CustomItemDescription1,
                CustomItemListsResources.Price,
                CustomItemListsResources.Labor,
                CustomItemListsResources.PriceLaborUnit,
                CustomItemListsResources.SizeOne,
                CustomItemListsResources.SizeTwo,
                CustomItemListsResources.SizeThree,
                CustomItemListsResources.Material,
                CustomItemListsResources.ItemType,
                CustomItemListsResources.Manufacturer,
                CustomItemListsResources.LengthBased,
                CustomItemListsResources.CustomItemList2,
                CustomItemListsResources.CustomItemCatalogNumberInitial,
            );

            await browser.sleep(1000);
            await new NavigationHelper().DirectlyTo(PagesResources.Estimates)
            await browser.sleep(3000);
            await new EstimatesHelper().ClickOnEstimate(testEstimate.estimateName);
            await browser.sleep(2000);

            await new SearchPage().clickSearchButton();
            await new SearchPage().ClickContentSourcesDropdownArrow();
            await browser.sleep(1000);
            await new SearchPage().ClickItemLibraryContent();
            await browser.sleep(1000);
            await new SearchItemHelper().SearchAndAddTakeoffItem(CustomItemListsResources.CustomItemDescription1, 1, SearchItemUK.Quantity);
            await new TakeoffItemSliderPage().CheckThatCommitButtonIsNotDisplayed();
            await browser.sleep(2000);
            await new EstimateTakeoffPage().clickAuditTrailButton();
            const cellValuesForRow = await new AuditTrailPage().gridUK.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
                CustomItemListsResources.Catalog,
                CustomItemListsResources.CustomItemCatalogNumberInitial,
                CustomItemListsResources.CustomItemDescription1,
                CustomItemListsResources.CustomItemEmptySize,
                CustomItemListsResources.CustomItemEmptyWorkBreakdown,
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

        afterAll(async () => {
            await new ItemManagerHelper().DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        });
    });

    describe('Swiss Company - Full screen takeoff, Search', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'Search-NewFullscreenTakeoff', 'Search-NewFullscreenTakeoffId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.Swiss_Company);
            await browser.sleep(2500);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingsPage().ClickNextBeginTakeoffButton();
            await new EstimateTakeoffPage().clickSearchButton();
        });

        it('should page be loaded', async () => {
            await new SearchPage().HasPageLoaded();
        });

        it('should click on search icon without any keyword', async () => {
            await new SearchItemHelper().SearchText('', false);

            expect(await new SearchPage().ReturnBeginSearchTitle()).toBe(searchData.defaultTextMessages.beginYourSearchTitle);
        });

        it('should make an invalid search', async () => {
            await new SearchItemHelper().SearchText(searchData.keywords.invalidKeyword, false);

            expect(await new SearchPage().ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
        });

        it('should make an valid search and clear search', async () => {
            await new SearchItemHelper().SearchText(SearchItemCH.CatalogNumber, true);
            await new SearchPage().ClickClearButton();

            expect(await new SearchPage().ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
        });

        it('should takeoff and item and click cancel', async () => {
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemCH.CatalogNumber, 1, SearchItemCH.Quantity);

            await browser.sleep(2000);
            expect(await new TakeoffItemSliderPage().CheckThatCancelButtonIsNotDisplayed()).toBeFalsy();
        });

        it('should check cells values from Price table', async () => {
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemCH.CatalogNumber, 1, SearchItemCH.Quantity);
            await browser.sleep(5000);
            const cellValuesForPriceTable = await new TakeoffItemSliderPage().gridSwissPrice.getAllCellValuesForTablesWithInput(1);
            expect(cellValuesForPriceTable).toEqual([
                SearchItemCH.Price,
                SearchItemCH.PriceTabPricePerLaborUnit,
                SearchItemCH.TotalPrice,
            ]);
        });

        it('should check cells values from Labor table', async () => {
            await new TakeoffItemSliderPage().ClickCancelButton();
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemCH.CatalogNumber, 1, SearchItemCH.Quantity);
            await browser.sleep(5000);
            const cellValuesForLaborTable = await new TakeoffItemSliderPage().gridSwissLabor.getAllCellValuesForTablesWithInput(1);
            expect(cellValuesForLaborTable).toEqual([
                SearchItemCH.Labor,
                SearchItemCH.PriceTabPricePerLaborUnit,
                SearchItemCH.TotalLabor
            ]);
        });

        it('should commit an item', async () => {
            await new TakeoffItemSliderPage().ClickCancelButton();
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemCH.CatalogNumber, 1, SearchItemCH.Quantity);

            await browser.sleep(2000);
            expect(await new TakeoffItemSliderPage().CheckThatCommitButtonIsNotDisplayed()).toBeFalsy();
        });

        it('should check that commited item is the first item in the audit trail grid', async () => {
            await browser.sleep(2000);
            await new EstimateTakeoffPage().clickAuditTrailButton();
            await browser.sleep(5000);
            const cellValuesForRow = await new AuditTrailPage().gridSwiss.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
                SearchItemCH.Catalog,
                SearchItemCH.CatalogNumber,
                SearchItemCH.ItemDescription,
                SearchItemCH.WorkBreakdown,
                SearchItemCH.Quantity,
                SearchItemCH.Price,
                SearchItemCH.DiscountMultiplier,
                SearchItemCH.NetPrice,
                SearchItemCH.Labor,
                SearchItemCH.PriceLaborUnit,
                SearchItemCH.TotalPrice,
                SearchItemCH.TotalLabor
            ]);
        });

        it('should commit a custom item list to audit trail', async () => {
            await browser.sleep(2000);
            await new ItemManagerHelper().NavigateToMyContent();
            await new ItemManagerHelper().CreateItemList(CustomItemListsResources.CustomItemList2);
            await new ItemManagerHelper().CreateCustomItem(
                CompanySettingsResources.Swiss_Company,
                CustomItemListsResources.CustomItemDescription1,
                CustomItemListsResources.Price,
                CustomItemListsResources.Labor,
                CustomItemListsResources.PriceLaborUnit,
                CustomItemListsResources.SizeOne,
                CustomItemListsResources.SizeTwo,
                CustomItemListsResources.SizeThree,
                CustomItemListsResources.Material,
                CustomItemListsResources.ItemType,
                CustomItemListsResources.Manufacturer,
                CustomItemListsResources.LengthBased,
                CustomItemListsResources.CustomItemList2,
                CustomItemListsResources.CustomItemCatalogNumberInitial,
            );
            await browser.sleep(1000);
            await new NavigationHelper().DirectlyTo(PagesResources.Estimates)
            await browser.sleep(3000);
            await new EstimatesHelper().ClickOnEstimate(testEstimate.estimateName);
            await browser.sleep(2000);

            await new SearchPage().clickSearchButton();
            await new SearchPage().ClickContentSourcesDropdownArrow();
            await browser.sleep(1000);
            await new SearchPage().ClickItemLibraryContent();
            await browser.sleep(1000);
            await new SearchItemHelper().SearchAndAddTakeoffItem(CustomItemListsResources.CustomItemDescription1, 1, SearchItemCH.Quantity);
            await new TakeoffItemSliderPage().CheckThatCommitButtonIsNotDisplayed();
            await browser.sleep(2000);
            await new EstimateTakeoffPage().clickAuditTrailButton();
            const cellValuesForRow = await new AuditTrailPage().gridSwiss.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
                CustomItemListsResources.Catalog,
                CustomItemListsResources.CustomItemCatalogNumberInitial,
                CustomItemListsResources.CustomItemDescription1,
                CustomItemListsResources.CustomItemEmptyWorkBreakdown,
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

        afterAll(async () => {
            await new ItemManagerHelper().DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        });
    });

    describe('US Company - Full screen takeoff, Search', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'Search-NewFullscreenTakeoff', 'Search-NewFullscreenTakeoffId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.US_Company);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await browser.sleep(2500);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingsPage().ClickNextBeginTakeoffButton();
            await new EstimateTakeoffPage().clickSearchButton();
        });

        it('should page be loaded', async () => {
            await new SearchPage().HasPageLoaded();
        });

        it('should click on search icon without any keyword', async () => {
            await new SearchItemHelper().SearchText('', false);

            expect(await new SearchPage().ReturnBeginSearchTitle()).toBe(searchData.defaultTextMessages.beginYourSearchTitle);
        });

        it('should make an invalid search', async () => {
            await new SearchItemHelper().SearchText(searchData.keywords.invalidKeyword, false);

            expect(await new SearchPage().ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
        });

        it('should make an valid search and clear search', async () => {
            await new SearchItemHelper().SearchText(SearchItemUSElectrical.Keyword, true);
            await new SearchPage().ClickClearButton();

            expect(await new SearchPage().ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
        });

        it('should takeoff and item and click cancel', async () => {
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUSElectrical.Keyword, 1, SearchItemUSElectrical.Quantity);

            await browser.sleep(2000);
            expect(await new TakeoffItemSliderPage().CheckThatCancelButtonIsNotDisplayed()).toBeFalsy();
        });

        it('should check cells values from Price table', async () => {
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUSElectrical.CatalogNumber, 1, SearchItemUSElectrical.Quantity);
            await browser.sleep(5000);
            const cellValuesForPriceTable = await new TakeoffItemSliderPage().gridUSElectricalPrice.getAllCellValuesForTablesWithInput(1);
            expect(cellValuesForPriceTable).toEqual([
                SearchItemUSElectrical.Price,
                SearchItemUSElectrical.PriceTabPricePerLaborUnit,
                SearchItemUSElectrical.TotalPrice,
            ]);
        });

        it('should check cells values from Labor table', async () => {
            await new TakeoffItemSliderPage().ClickCancelButton();
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUSElectrical.CatalogNumber, 1, SearchItemUSElectrical.Quantity);
            await browser.sleep(5000);
            const cellValuesForLaborTable = await new TakeoffItemSliderPage().gridUSElectricalLabor.getAllCellValuesForTablesWithInput(1);
            expect(cellValuesForLaborTable).toEqual([
                SearchItemUSElectrical.Labor,
                SearchItemUSElectrical.PriceTabPricePerLaborUnit,
                SearchItemUSElectrical.TotalLabor
            ]);
        });

        it('should commit an item', async () => {
            await new TakeoffItemSliderPage().ClickCancelButton();
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUSElectrical.CatalogNumber, 1, SearchItemUSElectrical.Quantity);

            await browser.sleep(2000);
            expect(await new TakeoffItemSliderPage().CheckThatCommitButtonIsNotDisplayed()).toBeFalsy();
        });

        it('should check that commited item is the first item in the audit trail grid', async () => {
            await browser.sleep(2000);
            await new EstimateTakeoffPage().clickAuditTrailButton();
            await browser.sleep(5000);
            const cellValuesForRow = await new AuditTrailPage().gridUSElectrical.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
                SearchItemUSElectrical.Catalog,
                SearchItemUSElectrical.CatalogNumber,
                SearchItemUSElectrical.ItemDescription,
                SearchItemUSElectrical.Size,
                SearchItemUSElectrical.WorkBreakdown,
                SearchItemUSElectrical.Quantity,
                SearchItemUSElectrical.Price,
                SearchItemUSElectrical.DiscountMultiplier,
                SearchItemUSElectrical.NetPrice,
                SearchItemUSElectrical.Labor,
                SearchItemUSElectrical.PriceLaborUnit,
                SearchItemUSElectrical.TotalPrice,
                SearchItemUSElectrical.TotalLabor
            ]);
        });

        it('should commit a custom item list to audit trail', async () => {
            await browser.sleep(2000);
            await new ItemManagerHelper().NavigateToMyContent();
            await new ItemManagerHelper().CreateItemList(CustomItemListsResources.CustomItemList2);
            await new ItemManagerHelper().CreateCustomItem(
                CompanySettingsResources.US_Company,
                CustomItemListsResources.CustomItemDescription1,
                CustomItemListsResources.Price,
                CustomItemListsResources.Labor,
                CustomItemListsResources.PriceLaborUnit,
                CustomItemListsResources.SizeOne,
                CustomItemListsResources.SizeTwo,
                CustomItemListsResources.SizeThree,
                CustomItemListsResources.Material,
                CustomItemListsResources.ItemType,
                CustomItemListsResources.Manufacturer,
                CustomItemListsResources.LengthBased,
                CustomItemListsResources.CustomItemList2,
                CustomItemListsResources.CustomItemCatalogNumberInitial,
            );
            await browser.sleep(1000);
            await new NavigationHelper().DirectlyTo(PagesResources.Estimates)
            await browser.sleep(3000);
            await new EstimatesHelper().ClickOnEstimate(testEstimate.estimateName);
            await browser.sleep(2000);

            await new SearchPage().clickSearchButton();
            await new SearchPage().ClickContentSourcesDropdownArrow();
            await browser.sleep(1000);
            await new SearchPage().ClickItemLibraryContentThrid();
            await browser.sleep(1000);
            await new SearchItemHelper().SearchAndAddTakeoffItem(CustomItemListsResources.CustomItemDescription1, 1, SearchItemUSElectrical.Quantity);
            await new TakeoffItemSliderPage().CheckThatCommitButtonIsNotDisplayed();
            await browser.sleep(2000);
            await new EstimateTakeoffPage().clickAuditTrailButton();
            const cellValuesForRow = await new AuditTrailPage().gridUSElectrical.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
                CustomItemListsResources.Catalog,
                CustomItemListsResources.CustomItemCatalogNumberInitial,
                CustomItemListsResources.CustomItemDescription1,
                CustomItemListsResources.CustomItemEmptySize,
                CustomItemListsResources.CustomItemEmptyWorkBreakdown,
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

        afterAll(async () => {
            //await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Mechanical);
            await new ItemManagerHelper().DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        });
    });

    describe('US Company - Full screen takeoff, Search', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'Search-NewFullscreenTakeoff', 'Search-NewFullscreenTakeoffId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.US_Company);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Mechanical);
            await browser.sleep(2500);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingsPage().ClickNextBeginTakeoffButton();
            await new EstimateTakeoffPage().clickSearchButton();
        });

        it('should page be loaded', async () => {
            await new SearchPage().HasPageLoaded();
        });

        it('should click on search icon without any keyword', async () => {
            await new SearchItemHelper().SearchText('', false);

            expect(await new SearchPage().ReturnBeginSearchTitle()).toBe(searchData.defaultTextMessages.beginYourSearchTitle);
        });

        it('should make an invalid search', async () => {
            await new SearchItemHelper().SearchText(searchData.keywords.invalidKeyword, false);

            expect(await new SearchPage().ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
        });

        it('should make an valid search and clear search', async () => {
            await new SearchItemHelper().SearchText(SearchItemUSElectrical.Keyword, true);
            await new SearchPage().ClickClearButton();

            expect(await new SearchPage().ReturnNoResultsText()).toBe(searchData.defaultTextMessages.noResultsText);
        });

        it('should takeoff and item and click cancel', async () => {
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUSMechanical.Keyword, 1, SearchItemUSMechanical.Quantity);

            await browser.sleep(2000);
            expect(await new TakeoffItemSliderPage().CheckThatCancelButtonIsNotDisplayed()).toBeFalsy();
        });

        it('should check cells values from Price table', async () => {
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUSMechanical.ItemDescription, 1, SearchItemUSMechanical.Quantity);
            await browser.sleep(5000);
            const cellValuesForPriceTable = await new TakeoffItemSliderPage().gridUSElectricalPrice.getAllCellValuesForTablesWithInput(1);
            expect(cellValuesForPriceTable).toEqual([
                SearchItemUSElectrical.Price,
                SearchItemUSElectrical.PriceTabPricePerLaborUnit,
                SearchItemUSElectrical.TotalPrice,
            ]);
        });

        it('should check cells values from Labor table', async () => {
            await new TakeoffItemSliderPage().ClickCancelButton();
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUSElectrical.CatalogNumber, 1, SearchItemUSElectrical.Quantity);
            await browser.sleep(5000);
            const cellValuesForLaborTable = await new TakeoffItemSliderPage().gridUSElectricalLabor.getAllCellValuesForTablesWithInput(1);
            expect(cellValuesForLaborTable).toEqual([
                SearchItemUSElectrical.Labor,
                SearchItemUSElectrical.PriceTabPricePerLaborUnit,
                SearchItemUSElectrical.TotalLabor
            ]);
        });

        it('should commit an item', async () => {
            await new TakeoffItemSliderPage().ClickCancelButton();
            await new SearchPage().ClickClearButton();
            await new SearchItemHelper().SearchAndAddTakeoffItem(SearchItemUSElectrical.CatalogNumber, 1, SearchItemUSElectrical.Quantity);

            await browser.sleep(2000);
            expect(await new TakeoffItemSliderPage().CheckThatCommitButtonIsNotDisplayed()).toBeFalsy();
        });

        it('should check that commited item is the first item in the audit trail grid', async () => {
            await browser.sleep(2000);
            await new EstimateTakeoffPage().clickAuditTrailButton();
            await browser.sleep(5000);
            const cellValuesForRow = await new AuditTrailPage().gridUSElectrical.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
                SearchItemUSElectrical.Catalog,
                SearchItemUSElectrical.CatalogNumber,
                SearchItemUSElectrical.ItemDescription,
                SearchItemUSElectrical.Size,
                SearchItemUSElectrical.WorkBreakdown,
                SearchItemUSElectrical.Quantity,
                SearchItemUSElectrical.Price,
                SearchItemUSElectrical.DiscountMultiplier,
                SearchItemUSElectrical.NetPrice,
                SearchItemUSElectrical.Labor,
                SearchItemUSElectrical.PriceLaborUnit,
                SearchItemUSElectrical.TotalPrice,
                SearchItemUSElectrical.TotalLabor
            ]);
        });

        it('should commit a custom item list to audit trail', async () => {
            await browser.sleep(2000);
            await new ItemManagerHelper().NavigateToMyContent();
            await new ItemManagerHelper().CreateItemList(CustomItemListsResources.CustomItemList2);
            await new ItemManagerHelper().CreateCustomItem(
                CompanySettingsResources.US_Company,
                CustomItemListsResources.CustomItemDescription1,
                CustomItemListsResources.Price,
                CustomItemListsResources.Labor,
                CustomItemListsResources.PriceLaborUnit,
                CustomItemListsResources.SizeOne,
                CustomItemListsResources.SizeTwo,
                CustomItemListsResources.SizeThree,
                CustomItemListsResources.Material,
                CustomItemListsResources.ItemType,
                CustomItemListsResources.Manufacturer,
                CustomItemListsResources.LengthBased,
                CustomItemListsResources.CustomItemList2,
                CustomItemListsResources.CustomItemCatalogNumberInitial,
            );
            await browser.sleep(1000);
            await new NavigationHelper().DirectlyTo(PagesResources.Estimates)
            await browser.sleep(3000);
            await new EstimatesHelper().ClickOnEstimate(testEstimate.estimateName);
            await browser.sleep(2000);

            await new SearchPage().clickSearchButton();
            await new SearchPage().ClickContentSourcesDropdownArrow();
            await browser.sleep(1000);
            await new SearchPage().ClickItemLibraryContentThrid();
            await browser.sleep(1000);
            await new SearchItemHelper().SearchAndAddTakeoffItem(CustomItemListsResources.CustomItemDescription1, 1, SearchItemUSElectrical.Quantity);
            await new TakeoffItemSliderPage().CheckThatCommitButtonIsNotDisplayed();
            await browser.sleep(2000);
            await new EstimateTakeoffPage().clickAuditTrailButton();
            const cellValuesForRow = await new AuditTrailPage().gridUSElectrical.getAllCellValuesForRow(1);
            expect(cellValuesForRow).toEqual([
                CustomItemListsResources.Catalog,
                CustomItemListsResources.CustomItemCatalogNumberInitial,
                CustomItemListsResources.CustomItemDescription1,
                CustomItemListsResources.CustomItemEmptySize,
                CustomItemListsResources.CustomItemEmptyWorkBreakdown,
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

        afterAll(async () => {
            //await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Mechanical);
            await new ItemManagerHelper().DeleteItemListDisplayed(CustomItemListsResources.CustomItemList2);
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        });
    });
});