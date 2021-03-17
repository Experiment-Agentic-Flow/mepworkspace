import { browser } from "protractor";
import { EstimatesHelper } from "../../../common/helpers/estimates/estimates.helper";
import { estimateUK, estimateSwissFrench, estimateUS } from "../../../common/data-setup/estimates/create-estimate.data";
import { CustomerHelper } from "../../../common/helpers/common/customer.helper";
import { NavigationHelper } from "../../../common/helpers/common/navigation.helper";
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { NameHandler } from "../../../common/handlers/name-handler";
import { SwissCustomItemWith0Labor, SwissCustomItemWith0Price, UKCustomItemWith0Labor, UKCustomItemWith0Price, USCustomItem1, USCustomItemWith0Labor, USCustomItemWith0Price } from "../../../common/data-setup/estimates/takeoff/custom-item.data";
import { CreateCustomItemHelper } from "../../../common/helpers/estimates/takeoff/create-custom-item.helper";
import { NotificationsFilterPopup, SummaryPage } from "../../../page-models/estimates/summary/summary.page";
import { EstimateTakeoffPage } from "../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { CompanySettingsHelper } from "../../../common/helpers/company-settings/company-settings.helper";

describe('Full screen takeoff , Custom Item, missing price and summary tests', () => {
    beforeAll(async () => {
        if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
            await new NavigationHelper().LogonToSite(
                browser.params.login.username,
                browser.params.login.password
            );
        } else {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
        }
    })

    describe('Swiss Company - Full screen takeoff, Custom Item, missing price and summary tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'MissingPriceNotificationTests', 'MissingPriceNotificationId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.SwissCompany);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItemWith0Price);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItemWith0Labor);
            await new EstimateTakeoffPage().clickNextSummaryButton();
        })

        it('should display correct missing price and labor notifications', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            expect(await new SummaryPage().getAllNotifications()).toEqual(jasmine.arrayContaining(['Missing Price\n1 item(s) without price\nView',
                'Missing Labor\n1 item(s) without labor\nView']));
        })

        it('should display correct number of rows when rows with missing price are filtered', async () => {
            await new SummaryPage().clickViewMissingPriceButton();
            await new SummaryPage().clickNotificationsFilterPopUp(NotificationsFilterPopup.ShowFilteredRows);
            await browser.sleep(2000);
            await new SummaryPage().gridSwiss.clickFreespaceRow();
            expect(await new SummaryPage().gridSwiss.getNumberOfAllDataRows()).toEqual(1);
        })

        it('should display correct rows when rows with missing price are filtered', async () => {
            await browser.sleep(1000);
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForRow(1)).toEqual([
                SwissCustomItemWith0Price.CatalogNumber,
                SwissCustomItemWith0Price.ItemDescription,
                SwissCustomItemWith0Price.Manufacturer,
                SwissCustomItemWith0Price.Quantity,
                SwissCustomItemWith0Price.Price,
                SwissCustomItemWith0Price.DiscountMultiplier,
                SwissCustomItemWith0Price.NetPrice,
                SwissCustomItemWith0Price.Labor,
                SwissCustomItemWith0Price.PriceTabPricePerLaborUnit,
                SwissCustomItemWith0Price.TotalPrice,
                SwissCustomItemWith0Price.TotalLabor
            ]);
        })

        it('should display correct number of rows when filter is removed', async () => {
            await browser.sleep(2000);
            await new SummaryPage().clickNotificationsToolbarIcon();
            await new SummaryPage().clickViewMissingPriceButton();
            await browser.sleep(1500);
            await new SummaryPage().clickNotificationsFilterPopUp(NotificationsFilterPopup.ShowAllRows);
            await browser.sleep(2000);
            await new SummaryPage().gridSwiss.clickFreespaceRow();
            expect(await new SummaryPage().gridSwiss.getNumberOfAllDataRows()).toEqual(2);
        })

        it('should display correct rows when filter is removed', async () => {
            await browser.sleep(2000);
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForRow(2)).toEqual([
                SwissCustomItemWith0Price.CatalogNumber,
                SwissCustomItemWith0Price.ItemDescription,
                SwissCustomItemWith0Price.Manufacturer,
                SwissCustomItemWith0Price.Quantity,
                SwissCustomItemWith0Price.Price,
                SwissCustomItemWith0Price.DiscountMultiplier,
                SwissCustomItemWith0Price.NetPrice,
                SwissCustomItemWith0Price.Labor,
                SwissCustomItemWith0Price.PriceTabPricePerLaborUnit,
                SwissCustomItemWith0Price.TotalPrice,
                SwissCustomItemWith0Price.TotalLabor
            ]);
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForRow(1)).toEqual([
                SwissCustomItemWith0Labor.CatalogNumber,
                SwissCustomItemWith0Labor.ItemDescription,
                SwissCustomItemWith0Labor.Manufacturer,
                SwissCustomItemWith0Labor.Quantity,
                SwissCustomItemWith0Labor.Price,
                SwissCustomItemWith0Labor.DiscountMultiplier,
                SwissCustomItemWith0Labor.NetPrice,
                SwissCustomItemWith0Labor.Labor,
                SwissCustomItemWith0Labor.PriceTabPricePerLaborUnit,
                SwissCustomItemWith0Labor.TotalPrice,
                SwissCustomItemWith0Labor.TotalLabor]);
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('UK Company - Full screen takeoff, Custom Item and Summary Tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'MissingLaborNotificationTests', 'MissingLaborNotificationId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers)
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKCompany);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await browser.sleep(1500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItemWith0Price);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItemWith0Labor);
            await new EstimateTakeoffPage().clickNextSummaryButton();
        })

        it('should display correct missing price and labor notifications', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            expect(await new SummaryPage().getAllNotifications()).toEqual(jasmine.arrayContaining(['Missing Price\n1 item(s) without price\nView',
                'Missing Labor\n1 item(s) without labor\nView']));
        })

        it('should display correct number of rows when rows with missing price are filtered', async () => {
            await new SummaryPage().clickViewMissingPriceButton();
            await new SummaryPage().clickNotificationsFilterPopUp(NotificationsFilterPopup.ShowFilteredRows);
            await browser.sleep(2000);
            await new SummaryPage().gridUK.clickFreespaceRow();
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(1);
        })

        it('should display correct rows when rows with missing price are filtered', async () => {
            await browser.sleep(1000);
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(1)).toEqual([
                UKCustomItemWith0Price.ItemType,
                UKCustomItemWith0Price.CatalogNumber,
                UKCustomItemWith0Price.ItemDescription,
                UKCustomItemWith0Price.SizeOne+'x'+UKCustomItemWith0Price.SizeTwo+'x'+UKCustomItemWith0Price.SizeThree,
                UKCustomItemWith0Price.Manufacturer,
                UKCustomItemWith0Price.Quantity,
                UKCustomItemWith0Price.Supplier,
                UKCustomItemWith0Price.QuoteReqest,
                UKCustomItemWith0Price.Price,
                UKCustomItemWith0Price.DiscountMultiplier,
                UKCustomItemWith0Price.NetPrice,
                UKCustomItemWith0Price.Labor,
                UKCustomItemWith0Price.PriceTabPricePerLaborUnit,
                UKCustomItemWith0Price.TotalPrice,
                UKCustomItemWith0Price.TotalLabor
            ]);
        })

        it('should display correct number of rows when filter is removed', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            await new SummaryPage().clickViewMissingPriceButton();
            await browser.sleep(2000);
            await new SummaryPage().clickNotificationsFilterPopUp(NotificationsFilterPopup.ShowAllRows);
            await browser.sleep(2000);
            await new SummaryPage().gridUK.clickFreespaceRow();
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(2);
        })

        it('should display correct rows when filter is removed', async () => {
            await browser.sleep(2000);
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(1)).toEqual([
                UKCustomItemWith0Labor.ItemType,
                UKCustomItemWith0Labor.CatalogNumber,
                UKCustomItemWith0Labor.ItemDescription,
                UKCustomItemWith0Labor.SizeOne+'x'+UKCustomItemWith0Labor.SizeTwo+'x'+UKCustomItemWith0Labor.SizeThree,
                UKCustomItemWith0Labor.Manufacturer,
                UKCustomItemWith0Labor.Quantity,
                UKCustomItemWith0Labor.Supplier,
                UKCustomItemWith0Labor.QuoteReqest,
                UKCustomItemWith0Labor.Price,
                UKCustomItemWith0Labor.DiscountMultiplier,
                UKCustomItemWith0Labor.NetPrice,
                UKCustomItemWith0Labor.Labor,
                UKCustomItemWith0Labor.PriceTabPricePerLaborUnit,
                UKCustomItemWith0Labor.TotalPrice,
                UKCustomItemWith0Labor.TotalLabor
            ]);
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(2)).toEqual([
                UKCustomItemWith0Price.ItemType,
                UKCustomItemWith0Price.CatalogNumber,
                UKCustomItemWith0Price.ItemDescription,
                UKCustomItemWith0Price.SizeOne+'x'+UKCustomItemWith0Price.SizeTwo+'x'+UKCustomItemWith0Price.SizeThree,
                UKCustomItemWith0Price.Manufacturer,
                UKCustomItemWith0Price.Quantity,
                UKCustomItemWith0Price.Supplier,
                UKCustomItemWith0Price.QuoteReqest,
                UKCustomItemWith0Price.Price,
                UKCustomItemWith0Price.DiscountMultiplier,
                UKCustomItemWith0Price.NetPrice,
                UKCustomItemWith0Price.Labor,
                UKCustomItemWith0Price.PriceTabPricePerLaborUnit,
                UKCustomItemWith0Price.TotalPrice,
                UKCustomItemWith0Price.TotalLabor]);
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Electrical Company - Full screen takeoff, Custom Item and Summary Tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'MissingPriceNotificationTests', 'MissingPriceNotificationId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers)
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItemWith0Price);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItemWith0Labor);
            await new EstimateTakeoffPage().clickNextSummaryButton();
        })

        it('should display correct missing price and labor notifications', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            expect(await new SummaryPage().getAllNotifications()).toEqual(jasmine.arrayContaining(['Missing Price\n1 item(s) without price\nView',
                'Missing Labor\n1 item(s) without labor\nView']));
        })

        it('should display correct number of rows when rows with missing price are filtered', async () => {
            await browser.sleep(1500);
            await new SummaryPage().clickViewMissingPriceButton();
            await new SummaryPage().clickNotificationsFilterPopUp(NotificationsFilterPopup.ShowFilteredRows);
            await browser.sleep(2000);
            await new SummaryPage().gridUSElectrical.clickFreespaceRow();
            expect(await new SummaryPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(1);
        })

        it('should display correct rows rows with missing price are filtered', async () => {
            await browser.sleep(1000);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(1)).toEqual([
                USCustomItemWith0Price.ItemType,
                USCustomItemWith0Price.CatalogNumber,
                USCustomItemWith0Price.ItemDescription,
                USCustomItemWith0Price.SizeOne + 'x' + USCustomItemWith0Price.SizeTwo + 'x' + USCustomItemWith0Price.SizeThree,
                USCustomItemWith0Price.Manufacturer,
                USCustomItemWith0Price.Supplier,
                USCustomItemWith0Price.QuoteReqest,
                USCustomItemWith0Price.Quantity,
                USCustomItemWith0Price.Price,
                USCustomItemWith0Price.DiscountMultiplier,
                USCustomItemWith0Price.NetPrice,
                USCustomItemWith0Price.Labor,
                USCustomItemWith0Price.PriceTabPricePerLaborUnit,
                USCustomItemWith0Price.TotalPrice,
                USCustomItemWith0Price.TotalLabor
            ]);
        })

        it('should display correct number of rows when filter is removed', async () => {
            await browser.sleep(2000);
            await new SummaryPage().clickNotificationsToolbarIcon();
            await new SummaryPage().clickViewMissingPriceButton();
            await new SummaryPage().clickNotificationsFilterPopUp(NotificationsFilterPopup.ShowAllRows);
            await browser.sleep(2000);
            await new SummaryPage().gridUSElectrical.clickFreespaceRow();
            expect(await new SummaryPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(2);
        })

        it('should display correct rows when filter is removed', async () => {
            await browser.sleep(2000);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(1)).toEqual([
                USCustomItemWith0Labor.ItemType,
                USCustomItemWith0Labor.CatalogNumber,
                USCustomItemWith0Labor.ItemDescription,
                USCustomItemWith0Labor.SizeOne + 'x' + USCustomItemWith0Labor.SizeTwo + 'x' + USCustomItemWith0Labor.SizeThree,
                USCustomItemWith0Labor.Manufacturer,
                USCustomItemWith0Labor.Supplier,
                USCustomItemWith0Labor.QuoteReqest,
                USCustomItemWith0Labor.Quantity,
                USCustomItemWith0Labor.Price,
                USCustomItemWith0Labor.DiscountMultiplier,
                USCustomItemWith0Labor.NetPrice,
                USCustomItemWith0Labor.Labor,
                USCustomItemWith0Labor.PriceTabPricePerLaborUnit,
                USCustomItemWith0Labor.TotalPrice,
                USCustomItemWith0Labor.TotalLabor
            ]);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(2)).toEqual([
                USCustomItemWith0Price.ItemType,
                USCustomItemWith0Price.CatalogNumber,
                USCustomItemWith0Price.ItemDescription,
                USCustomItemWith0Price.SizeOne + 'x' + USCustomItemWith0Price.SizeTwo + 'x' + USCustomItemWith0Price.SizeThree,
                USCustomItemWith0Price.Manufacturer,
                USCustomItemWith0Price.Supplier,
                USCustomItemWith0Price.QuoteReqest,
                USCustomItemWith0Price.Quantity,
                USCustomItemWith0Price.Price,
                USCustomItemWith0Price.DiscountMultiplier,
                USCustomItemWith0Price.NetPrice,
                USCustomItemWith0Price.Labor,
                USCustomItemWith0Price.PriceTabPricePerLaborUnit,
                USCustomItemWith0Price.TotalPrice,
                USCustomItemWith0Price.TotalLabor]);
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})