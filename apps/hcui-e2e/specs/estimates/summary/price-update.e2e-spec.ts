import { browser } from "protractor";
import { EstimatesHelper } from "../../../common/helpers/estimates/estimates.helper";
import { estimateUK } from "../../../common/data-setup/estimates/create-estimate.data";
import { CustomerHelper } from "../../../common/helpers/common/customer.helper";
import { NavigationHelper } from "../../../common/helpers/common/navigation.helper";
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { NameHandler } from "../../../common/handlers/name-handler";
import { SeedDataHelper } from "../../../common/helpers/common/seed-data.helper";
import { EstimatesPage } from "../../../page-models/estimates/estimates.page";
import { EstimateTakeoffPage } from "../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { NotificationsFilterPopup, SummaryPage } from "../../../page-models/estimates/summary/summary.page";
import { CreateCustomItemHelper } from "../../../common/helpers/estimates/takeoff/create-custom-item.helper";
import { UKCustomItem1, UKCustomItemWith0Labor, UKCustomItemWith0Price, UKCustomItemWith0Price0Labor } from "../../../common/data-setup/estimates/takeoff/custom-item.data";
import { UKPriceUpdateItem1WithIncorrectPrice, UKPriceUpdateItem2WithIncorrectPrice } from "../../../common/data-setup/estimates/takeoff/price-update.data";

describe('Full screen takeoff , Price Update Tests', () => {
    const dataArray = [
        {
            itemType: "Pipe",
            catalogNumber: "EPB110010",
            itemDescription: "Marley EPB110010 10mmx100m Pipe Barrier",
            sizeString: "200mm",
            manufacturer: "Marley Plumbing & Drainage",
            supplier: '',
            quoteReqest: '',
            quantity: '34.00',
            unitPrice: 10,
            discountMultiplier: 1,
            netPrice: 10,
            labor: 1.333,
            priceLaborUnit: 1,
            priceLaborUnitDisplayValue: 1,
            totalPrice: 340.00,
            totalLabor: 45.322,
            catalog: "Luckins",
            itemId: "385617037",
            material: "PE-X Grey",
            measureType: "length",
        },
        {
            itemType: 'Bend',
            catalogNumber: 'ACONLED/FBEND',
            itemDescription: "Ansell ACONLED/FBEND Flexi Bend 200mm",
            sizeString: "200mm",
            manufacturer: 'Metsec Cable Management',
            supplier: '',
            quoteReqest: '',
            quantity: 34,
            unitPrice: 1.10,
            discountMultiplier: 1.000,
            netPrice: 1.10,
            labor: 0.00,
            priceLaborUnit: 1,
            priceLaborUnitDisplayValue: 1,
            totalPrice: 37.40,
            totalLabor: 0.000,
            catalog: "Luckins",
            itemId: '401468319',
            material: '',
            measureType: "count",
        },
    ]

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

    describe('UK Company - Price updae tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'PriceUpdateTests', 'PriceUpdateTestsId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKCompany);
            await new SeedDataHelper().createEUEstimateWithNoDrawingUploadTakeoff(testEstimate.estimateName, dataArray);
            await browser.refresh();
            await browser.sleep(10000);
            await new EstimatesPage().clickOnEstimate(testEstimate.estimateName);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItemWith0Price0Labor);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItem1);
            await new EstimateTakeoffPage().clickNextSummaryButton();
        })

        it('should display correct missing price and labor notifications', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            expect(await new SummaryPage().getAllNotifications()).toEqual(['Pricing Update\n2 item(s) with an updated price\nView\nUpdate Prices',
                'Missing Price\n1 item(s) without price\nView',
                'Missing Labor\n2 item(s) without labor\nView']);
        })

        it('should display correct number of rows when rows with price update notifications are filtered', async () => {
            await new SummaryPage().clickViewPriceUpdateButton();
            await browser.sleep(2000);
            await new SummaryPage().clickNotificationsFilterPopUp(NotificationsFilterPopup.ShowFilteredRows);
            await browser.sleep(2000);
            await new SummaryPage().gridUK.clickFreespaceRow();
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(2);
        })

        it('should display correct rows when rows with price update notification are filtered', async () => {
            await browser.sleep(1000);
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(1)).toEqual(UKPriceUpdateItem1WithIncorrectPrice);
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(2)).toEqual(UKPriceUpdateItem2WithIncorrectPrice);
        })

        it('should display correct number of rows when filter is removed', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            await new SummaryPage().clickViewPriceUpdateButton();
            await browser.sleep(2000);
            await new SummaryPage().clickNotificationsFilterPopUp(NotificationsFilterPopup.ShowAllRows);
            await browser.sleep(2000);
            await new SummaryPage().gridUK.clickFreespaceRow();
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(4);
        })

        // it('should display correct rows when filter is removed', async () => {
        //     await browser.sleep(2000);
        //     expect(await new SummaryPage().gridUK.getAllCellValuesForRow(1)).toEqual([
        //         UKCustomItemWith0Labor.ItemType,
        //         UKCustomItemWith0Labor.CatalogNumber,
        //         UKCustomItemWith0Labor.ItemDescription,
        //         UKCustomItemWith0Labor.SizeOne + 'x' + UKCustomItemWith0Labor.SizeTwo + 'x' + UKCustomItemWith0Labor.SizeThree,
        //         UKCustomItemWith0Labor.Manufacturer,
        //         UKCustomItemWith0Labor.Quantity,
        //         UKCustomItemWith0Labor.Supplier,
        //         UKCustomItemWith0Labor.QuoteReqest,
        //         UKCustomItemWith0Labor.Price,
        //         UKCustomItemWith0Labor.DiscountMultiplier,
        //         UKCustomItemWith0Labor.NetPrice,
        //         UKCustomItemWith0Labor.Labor,
        //         UKCustomItemWith0Labor.PriceTabPricePerLaborUnit,
        //         UKCustomItemWith0Labor.TotalPrice,
        //         UKCustomItemWith0Labor.TotalLabor
        //     ]);
        //     expect(await new SummaryPage().gridUK.getAllCellValuesForRow(2)).toEqual([
        //         UKCustomItemWith0Price.ItemType,
        //         UKCustomItemWith0Price.CatalogNumber,
        //         UKCustomItemWith0Price.ItemDescription,
        //         UKCustomItemWith0Price.SizeOne + 'x' + UKCustomItemWith0Price.SizeTwo + 'x' + UKCustomItemWith0Price.SizeThree,
        //         UKCustomItemWith0Price.Manufacturer,
        //         UKCustomItemWith0Price.Quantity,
        //         UKCustomItemWith0Price.Supplier,
        //         UKCustomItemWith0Price.QuoteReqest,
        //         UKCustomItemWith0Price.Price,
        //         UKCustomItemWith0Price.DiscountMultiplier,
        //         UKCustomItemWith0Price.NetPrice,
        //         UKCustomItemWith0Price.Labor,
        //         UKCustomItemWith0Price.PriceTabPricePerLaborUnit,
        //         UKCustomItemWith0Price.TotalPrice,
        //         UKCustomItemWith0Price.TotalLabor]);
        // })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})