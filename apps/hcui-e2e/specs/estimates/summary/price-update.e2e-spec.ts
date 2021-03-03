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

describe('Full screen takeoff , Price Update Tests', () => {
    const dataArray = [
        {
            catalog: "Luckins",
            catalogNumber: "EPB110010",
            discountMultiplier: 1,
            itemDescription: "Marley EPB110010 10mmx100m Pipe Barrier",
            itemId: "385617037",
            itemType: "Pipe",
            labor: 1.333,
            manufacturer: "Marley Plumbing & Drainage",
            material: "PE-X Grey",
            measureType: "length",
            priceLaborUnit: 1,
            priceLaborUnitDisplayValue: 1,
            quantity: 34,
            sizeString: "200mm",
            unitPrice: 10,
        },
        {   
            catalog: "Luckins",
            itemDescription: "Ansell ACONLED/FBEND Flexi Bend 200mm",
            itemId: '401468319',
            itemType: 'Custom',    
            manufacturer: 'Metsec Cable Management',
            material: '',
            quantity: 34,
            unitPrice: 1.10,
            discountMultiplier: 1.000,
            measureType: "count",
            labor: 0.450,
            priceLaborUnit: 1,
            priceLaborUnitDisplayValue: 1,
            sizeString: "200mm",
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
        })

        it('should display price update notification when item price is not up to date', async () => {
            await new EstimatesPage().clickOnEstimate(testEstimate.estimateName);
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new SummaryPage().clickNotificationsToolbarIcon();
            expect(await new SummaryPage().getAllNotifications()).toEqual(jasmine.arrayContaining(['Pricing Update\n2 item(s) with an updated price']));
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})