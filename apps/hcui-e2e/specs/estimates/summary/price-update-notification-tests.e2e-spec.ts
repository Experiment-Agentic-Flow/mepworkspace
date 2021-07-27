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
import { SummaryPage } from "../../../page-models/estimates/summary/summary.page";
import { CreateCustomItemHelper } from "../../../common/helpers/estimates/takeoff/create-custom-item.helper";
import { UKCustomItem1, UKCustomItemWith0Price0Labor } from "../../../common/data-setup/estimates/takeoff/custom-item.data";
import { UKPriceUpdateItem1WithIncorrectPrice, UKPriceUpdateItem2WithIncorrectPrice } from "../../../common/data-setup/estimates/takeoff/price-update.data";
import { NotificationsFor, NotificationsHelper } from "../../../common/helpers/estimates/summary/notifications.helper";

describe('Full screen takeoff , Price Update notification Tests', () => {
    const dataArray = [UKPriceUpdateItem1WithIncorrectPrice, UKPriceUpdateItem2WithIncorrectPrice]

    beforeAll(async () => {
        if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
            await new NavigationHelper().LogonToSite(
                browser.params.regionLogin.email,
                browser.params.regionLogin.password
            );
        } else {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
        }
    })

    describe('UK Company - Price update notification tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'PriceUpdateTests', 'PriceUpdateTestsId');
        beforeAll(async () => {
            await browser.sleep(1500);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKCompany);
            await browser.sleep(2500);
            await new SeedDataHelper().createEUEstimateWithNoDrawingUploadTakeoff(testEstimate.estimateName, dataArray);
            await new EstimatesPage().clickOnEstimate(testEstimate.estimateName);
            await browser.sleep(2500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItemWith0Price0Labor);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItem1);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
        })

        it('should display correct missing price and labor notifications', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            await browser.sleep(3000);
            expect(await new SummaryPage().getAllNotifications()).toEqual(['Pricing Update\n2 item(s) with an updated price\nView\nUpdate Prices',
                'Missing Price\n1 item(s) without price\nView',
                'Missing Labor\n2 item(s) without labor\nView']);
            await new SummaryPage().clickNotificationsToolbarIcon();
        })

        it('should display correct number of rows when rows with price update notifications are filtered', async () => {
            await new NotificationsHelper().showRowsWithNotifications(NotificationsFor.PriceUpdate);
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(2);
        })

        it('should display correct rows when rows with price update notification are filtered', async () => {
            await browser.sleep(1500);
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(1)).toEqual(Object.values(UKPriceUpdateItem1WithIncorrectPrice).slice(0, 15));
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(2)).toEqual(Object.values(UKPriceUpdateItem2WithIncorrectPrice).slice(0, 15));
        })

        it('should display correct number of rows when filter is removed', async () => {
            await new NotificationsHelper().showAllRows(NotificationsFor.PriceUpdate);
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(4);
        })

        it('should display correct rows when filter is removed', async () => {
            await browser.sleep(2000);
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(1)).toEqual(Object.values(UKPriceUpdateItem1WithIncorrectPrice).slice(0, 15));
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(2)).toEqual(Object.values(UKCustomItem1).slice(0, 15));
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(3)).toEqual(Object.values(UKCustomItemWith0Price0Labor).slice(0, 15));
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(4)).toEqual(Object.values(UKPriceUpdateItem2WithIncorrectPrice).slice(0, 15));
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})