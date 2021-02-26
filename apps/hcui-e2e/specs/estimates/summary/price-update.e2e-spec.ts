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

describe('Full screen takeoff , Custom Item and Summary Tests', () => {
    const dataArray = [
        {
            catalog: "Luckins",
            catalogNumber: "EPB110010",
            discountMultiplier: 1,
            itemDescription: "Marley EPB110010 10mmx100m Pipe Barrier",
            itemId: "385617037",
            sizeString: "200mm",
            quantity: 34,
            itemType: "Pipe",
            labor: 20,
            manufacturer: "Marley Plumbing & Drainage",
            material: "PE-X Grey",
            measureType: "length",
            unitPrice: 0,
        },
        {   
            catalog: "Luckins",
            itemId: '401468319',
            itemType: 'Custom',
            material: '',
            itemDescription: "Ansell ACONLED/FBEND Flexi Bend 200mm",
            sizeString: "200mm",
            manufacturer: 'Metsec Cable Management',
            quantity: 34,
            unitPrice: 1.10,
            discountMultiplier: 1.000,
            measureType: "count",
            labor: 0.428,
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
        await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKCompany);
        await browser.sleep(15000)
    })

    describe('UK Company - Price updae tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'PriceUpdateTests', 'PriceUpdateTestsId');
        beforeAll(async () => {
            await new SeedDataHelper().createEUEstimateWithNoDrawingUploadTakeoff(testEstimate.estimateName, dataArray);
            await browser.sleep(10000);
        })

        it('should display correct column values on summary page of custom item - takeoff from full screeen takeoff page', async () => {
            await browser.refresh();
            await browser.sleep(10000);
            await new EstimatesPage().clickOnEstimate(testEstimate.estimateName);
            await browser.sleep(120000);
        })

        afterAll(async () => {
            //await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})