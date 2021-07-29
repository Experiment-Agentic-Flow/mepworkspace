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
import { UKPriceUpdateItem1WithIncorrectPrice, UKPriceUpdateItem1WithUpdatedPrice, UKPriceUpdateItem2WithIncorrectPrice, UKPriceUpdateItem2WithUpdatedPrice } from "../../../common/data-setup/estimates/takeoff/price-update.data";
import { NotificationsFor, NotificationsHelper } from "../../../common/helpers/estimates/summary/notifications.helper";

describe('Full screen takeoff , Price Update Tests', () => {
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

    describe('UK Company - Price updae tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'PriceUpdateTests', 'PriceUpdateTestsId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKCompany);
            await browser.sleep(2500);
            await new SeedDataHelper().createEUEstimateWithNoDrawingUploadTakeoff(testEstimate.estimateName, dataArray);
            await new EstimatesPage().clickOnEstimate(testEstimate.estimateName);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
        })

        it('should display correct missing price and labor notifications', async () => {
            await new SummaryPage().clickNotificationsToolbarIcon();
            await browser.sleep(3000);
            await new SummaryPage().clickUpdatePricesButton();
            await new SummaryPage().gridUK.clickFreespaceRow();
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(1)).toEqual(Object.values(UKPriceUpdateItem1WithUpdatedPrice).slice(0,15));
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(2)).toEqual(Object.values(UKPriceUpdateItem2WithUpdatedPrice).slice(0,15));
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})