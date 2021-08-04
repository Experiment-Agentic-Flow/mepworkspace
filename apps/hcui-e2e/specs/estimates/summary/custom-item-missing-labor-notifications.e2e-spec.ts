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
import { NotificationsFor, NotificationsHelper } from "../../../common/helpers/estimates/summary/notifications.helper";
import { DrawingsPage } from "../../../page-models/estimates/estimate-setup/drawings.page";

describe('Full screen takeoff , Custom Item, missing labor and summary tests', () => {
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

    describe('Swiss Company - Full screen takeoff, Custom Item, missing labor and summary tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'MissingLaborNotificationTests', 'MissingLaborNotificationId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.CHMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await browser.sleep(1500);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await browser.sleep(1500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItemWith0Price);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItemWith0Labor);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
        })

        it('should display correct missing price and labor notifications', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            expect(await new SummaryPage().getAllNotifications()).toEqual(jasmine.arrayContaining(['Missing Price\n1 item(s) without price\nView',
                'Missing Labor\n1 item(s) without labor\nView']));
            await new SummaryPage().clickNotificationsToolbarIcon();
        })

        it('should display correct number of rows when rows with missing labor are filtered', async () => {
            await new NotificationsHelper().showRowsWithNotifications(NotificationsFor.MissingLabor);
            await browser.sleep(1500);
            expect(await new SummaryPage().gridSwiss.getNumberOfAllDataRows()).toEqual(1);
        })

        it('should display correct rows when rows with missing labor are filtered', async () => {
            await browser.sleep(1500);
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForRow(1)).toEqual(Object.values(SwissCustomItemWith0Labor).slice(0,13));
        })

        it('should display correct number of rows when filter is removed', async () => {
            await new NotificationsHelper().showAllRows(NotificationsFor.MissingLabor);
            await browser.sleep(1500);
            expect(await new SummaryPage().gridSwiss.getNumberOfAllDataRows()).toEqual(2);
        })

        it('should display correct rows when filter is removed', async () => {
            await browser.sleep(2000);
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForRow(2)).toEqual(Object.values(SwissCustomItemWith0Price).slice(0,13));
            expect(await new SummaryPage().gridSwiss.getAllCellValuesForRow(1)).toEqual(Object.values(SwissCustomItemWith0Labor).slice(0,13));
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('UK Company - Full screen takeoff, Custom Item, missing labor and summary tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'MissingLaborNotificationTests', 'MissingLaborNotificationId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers)
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await browser.sleep(1500);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await browser.sleep(1500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItemWith0Price);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItemWith0Labor);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
        })

        it('should display correct missing price and labor notifications', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            expect(await new SummaryPage().getAllNotifications()).toEqual(jasmine.arrayContaining(['Missing Price\n1 item(s) without price\nView',
                'Missing Labor\n1 item(s) without labor\nView']));
            await new SummaryPage().clickNotificationsToolbarIcon();
        })

        it('should display correct number of rows when rows with missing labor are filtered', async () => {
            await new NotificationsHelper().showRowsWithNotifications(NotificationsFor.MissingLabor);
            await browser.sleep(1500);
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(1);
        })

        it('should display correct rows when rows with missing labor are filtered', async () => {
            await browser.sleep(1500);
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(1)).toEqual(Object.values(UKCustomItemWith0Labor).slice(0,15));
        })

        it('should display correct number of rows when filter is removed', async () => {
            await new NotificationsHelper().showAllRows(NotificationsFor.MissingLabor);
            await browser.sleep(1500);
            expect(await new SummaryPage().gridUK.getNumberOfAllDataRows()).toEqual(2);
        })

        it('should display correct rows when filter is removed', async () => {
            await browser.sleep(2000);
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(1)).toEqual(Object.values(UKCustomItemWith0Labor).slice(0,15));
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(2)).toEqual(Object.values(UKCustomItemWith0Price).slice(0,15));
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Electrical Company - Full screen takeoff, Custom Item, missing labor and summary tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'MissingLaborNotificationTests', 'MissingLaborNotificationId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers)
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USElec);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await browser.sleep(1500);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await browser.sleep(1500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItemWith0Price);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItemWith0Labor);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
        })

        it('should display correct missing price and labor notifications', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            expect(await new SummaryPage().getAllNotifications()).toEqual(jasmine.arrayContaining(['Missing Price\n1 item(s) without price\nView',
                'Missing Labor\n1 item(s) without labor\nView']));
            await new SummaryPage().clickNotificationsToolbarIcon();
        })

        it('should display correct number of rows when rows with missing labor are filtered', async () => {
            await new NotificationsHelper().showRowsWithNotifications(NotificationsFor.MissingLabor);
            await browser.sleep(1500);
            expect(await new SummaryPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(1);
        })

        it('should display correct rows when rows with missing labor are filtered', async () => {
            await browser.sleep(1500);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(1)).toEqual(Object.values(USCustomItemWith0Labor).slice(0,15));
        })

        it('should display correct number of rows when filter is removed', async () => {
            await new NotificationsHelper().showAllRows(NotificationsFor.MissingLabor);
            await browser.sleep(1500);
            expect(await new SummaryPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(2);
        })

        it('should display correct rows when filter is removed', async () => {
            await browser.sleep(2000);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(1)).toEqual(Object.values(USCustomItemWith0Labor).slice(0,15));
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(2)).toEqual(Object.values(USCustomItemWith0Price).slice(0,15));
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Mechanical Company - Full screen takeoff, Custom Item, missing labor and summary tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'MissingLaborNotificationTests', 'MissingLaborNotificationId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers)
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await browser.sleep(1500);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await browser.sleep(1500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItemWith0Price);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItemWith0Labor);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
        })

        it('should display correct missing price and labor notifications', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            expect(await new SummaryPage().getAllNotifications()).toEqual(jasmine.arrayContaining(['Missing Price\n1 item(s) without price\nView',
                'Missing Labor\n1 item(s) without labor\nView']));
            await new SummaryPage().clickNotificationsToolbarIcon();
        })

        it('should display correct number of rows when rows with missing labor are filtered', async () => {
            await new NotificationsHelper().showRowsWithNotifications(NotificationsFor.MissingLabor);
            await browser.sleep(1500);
            expect(await new SummaryPage().gridUSMechanical.getNumberOfAllDataRows()).toEqual(1);
        })

        it('should display correct rows when rows with missing labor are filtered', async () => {
            await browser.sleep(1500);
            expect(await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(1)).toEqual(Object.values(USCustomItemWith0Labor).slice(0,15));
        })

        it('should display correct number of rows when filter is removed', async () => {
            await new NotificationsHelper().showAllRows(NotificationsFor.MissingLabor);
            await browser.sleep(1500);
            expect(await new SummaryPage().gridUSMechanical.getNumberOfAllDataRows()).toEqual(2);
        })

        it('should display correct rows when filter is removed', async () => {
            await browser.sleep(2000);
            expect(await new SummaryPage().gridUSMechanical.getAllCellValuesForRow(1)).toEqual(Object.values(USCustomItemWith0Labor).slice(0,15));
            expect(await new SummaryPage().gridUSMechanical.getAllCellValuesForRow(2)).toEqual(Object.values(USCustomItemWith0Price).slice(0,15));
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})