import { browser } from "protractor";
import { EstimatesHelper } from "../../../common/helpers/estimates/estimates.helper";
import { estimateUK, estimateSwissFrench, estimateUS } from "../../../common/data-setup/estimates/create-estimate.data";
import { CustomerHelper } from "../../../common/helpers/common/customer.helper";
import { NavigationHelper } from "../../../common/helpers/common/navigation.helper";
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { NameHandler } from "../../../common/handlers/name-handler";
import { SwissCustomItemWith0Labor, SwissCustomItemWith0Price, UKCustomItemWith0Labor, UKCustomItemWith0Price, UKCustomItemWith0Price0Labor, USCustomItem1, USCustomItemWith0Labor, USCustomItemWith0Price } from "../../../common/data-setup/estimates/takeoff/custom-item.data";
import { CreateCustomItemHelper } from "../../../common/helpers/estimates/takeoff/create-custom-item.helper";
import { NotificationsFilterPopup, SummaryPage } from "../../../page-models/estimates/summary/summary.page";
import { EstimateTakeoffPage } from "../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { CompanySettingsHelper } from "../../../common/helpers/company-settings/company-settings.helper";
import { NotificationsFor, NotificationsHelper } from "../../../common/helpers/estimates/summary/notifications.helper";
import { SearchHelper } from "../../../common/helpers/estimates/takeoff/search.helper";
import * as ContentSourceResources from '../../../common/resources/estimates/takeoff/content-source.resources.json';
import { TakeoffHelper } from "../../../common/helpers/estimates/takeoff/takeoff-helper";

describe('Full screen takeoff , Summary and grouping items tests', () => {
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

    describe('Swiss Company - Full screen takeoff, Summary and grouping items tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'GroupingItemsTests', 'GroupingItemsTests');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.SwissCompany);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItemWith0Price);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItemWith0Labor);
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.IGH, '4503856', '10.00');
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.IGH, '10343700', '10.00');
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new 
        })

        it('should display correct missing price and labor notifications', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            expect(await new SummaryPage().getAllNotifications()).toEqual(jasmine.arrayContaining(['Missing Price\n1 item(s) without price\nView',
                'Missing Labor\n1 item(s) without labor\nView']));
        })

    //     it('should display correct number of rows when rows with missing price are filtered', async () => {
    //         await new NotificationsHelper().showRowsWithNotifications(NotificationsFor.MissingPrice);
    //         expect(await new SummaryPage().gridSwiss.getNumberOfAllDataRows()).toEqual(1);
    //     })

    //     it('should display correct rows when rows with missing price are filtered', async () => {
    //         await browser.sleep(1000);
    //         expect(await new SummaryPage().gridSwiss.getAllCellValuesForRow(1)).toEqual(Object.values(SwissCustomItemWith0Price));
    //     })

    //     it('should display correct number of rows when filter is removed', async () => {
    //         await new NotificationsHelper().showAllRows(NotificationsFor.MissingPrice);
    //         expect(await new SummaryPage().gridSwiss.getNumberOfAllDataRows()).toEqual(2);
    //     })

    //     it('should display correct rows when filter is removed', async () => {
    //         await browser.sleep(2000);
    //         expect(await new SummaryPage().gridSwiss.getAllCellValuesForRow(1)).toEqual(Object.values(SwissCustomItemWith0Labor));
    //         expect(await new SummaryPage().gridSwiss.getAllCellValuesForRow(2)).toEqual(Object.values(SwissCustomItemWith0Price));
    //     })

    //     afterAll(async () => {
    //         await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
    //     })
    // })

    // describe('UK Company - Full screen takeoff, Custom Item, missing price and summary tests', () => {
    //     const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'MissingLaborNotificationTests', 'MissingLaborNotificationId');
    //     beforeAll(async () => {
    //         await new NavigationHelper().DirectlyTo(PagesResources.Customers)
    //         await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKCompany);
    //         await new EstimatesHelper().createNewEstimate(testEstimate);
    //         await new NavigationHelper().DirectlyTo('/estimate-takeoff');
    //         await browser.sleep(1500);
    //         await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItemWith0Price);
    //         await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItemWith0Labor);
    //         await new EstimateTakeoffPage().clickNextSummaryButton();
    //     })

    //     it('should display correct missing price and labor notifications', async () => {
    //         await new SummaryPage().clickNotificationsToolbarIcon();
    //         expect(await new SummaryPage().getAllNotifications()).toEqual(jasmine.arrayContaining(['Missing Price\n1 item(s) without price\nView',
    //             'Missing Labor\n1 item(s) without labor\nView']));
    //     })

    //     it('should display correct number of rows when rows with missing price are filtered', async () => {
    //         await new NotificationsHelper().showRowsWithNotifications(NotificationsFor.MissingPrice);
    //         expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(1);
    //     })

    //     it('should display correct rows when rows with missing price are filtered', async () => {
    //         await browser.sleep(1000);
    //         expect(await new SummaryPage().gridUK.getAllCellValuesForRow(1)).toEqual(Object.values(UKCustomItemWith0Price).slice(0, 15));
    //     })

    //     it('should display correct number of rows when filter is removed', async () => {
    //         await new NotificationsHelper().showAllRows(NotificationsFor.MissingPrice);
    //         expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(2);
    //     })

    //     it('should display correct rows when filter is removed', async () => {
    //         await browser.sleep(2000);
    //         expect(await new SummaryPage().gridUK.getAllCellValuesForRow(1)).toEqual(Object.values(UKCustomItemWith0Labor).slice(0, 15));
    //         expect(await new SummaryPage().gridUK.getAllCellValuesForRow(2)).toEqual(Object.values(UKCustomItemWith0Price).slice(0, 15));
    //     })

    //     afterAll(async () => {
    //         await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
    //     })
    // })

    // describe('US Electrical Company - Full screen takeoff, Custom Item, missing price and summary tests', () => {
    //     const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'MissingPriceNotificationTests', 'MissingPriceNotificationId');
    //     beforeAll(async () => {
    //         await new NavigationHelper().DirectlyTo(PagesResources.Customers)
    //         await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
    //         await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
    //         await new EstimatesHelper().createNewEstimate(testEstimate);
    //         await new NavigationHelper().DirectlyTo('/estimate-takeoff');
    //         await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItemWith0Price);
    //         await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItemWith0Labor);
    //         await new EstimateTakeoffPage().clickNextSummaryButton();
    //     })

    //     it('should display correct missing price and labor notifications', async () => {
    //         await new SummaryPage().clickNotificationsToolbarIcon();
    //         expect(await new SummaryPage().getAllNotifications()).toEqual(jasmine.arrayContaining(['Missing Price\n1 item(s) without price\nView',
    //             'Missing Labor\n1 item(s) without labor\nView']));
    //     })

    //     it('should display correct number of rows when rows with missing price are filtered', async () => {
    //         await new NotificationsHelper().showRowsWithNotifications(NotificationsFor.MissingPrice);
    //         expect(await new SummaryPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(1);
    //     })

    //     it('should display correct rows rows with missing price are filtered', async () => {
    //         await browser.sleep(1000);
    //         expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(1)).toEqual(Object.values(USCustomItemWith0Price).slice(0,15));
    //     })

    //     it('should display correct number of rows when filter is removed', async () => {
    //         await new NotificationsHelper().showAllRows(NotificationsFor.MissingPrice);
    //         expect(await new SummaryPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(2);
    //     })

    //     it('should display correct rows when filter is removed', async () => {
    //         await browser.sleep(2000);
    //         expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(1)).toEqual(Object.values(USCustomItemWith0Labor).slice(0,15));
    //         expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(2)).toEqual(Object.values(USCustomItemWith0Price).slice(0,15));
    //     })

    //     afterAll(async () => {
    //         await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
    //     })
    })
})