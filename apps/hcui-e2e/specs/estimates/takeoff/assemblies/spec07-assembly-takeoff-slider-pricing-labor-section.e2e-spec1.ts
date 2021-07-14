import { browser } from "protractor";
import { EstimatesHelper } from "../../../../common/helpers/estimates/estimates.helper";
import { estimateUS } from "../../../../common/data-setup/estimates/create-estimate.data";
import { CustomerHelper } from "../../../../common/helpers/common/customer.helper";
import { NavigationHelper } from "../../../../common/helpers/common/navigation.helper";
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import * as ContentSourceResources from '../../../../common/resources/estimates/takeoff/content-source.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import { NameHandler } from "../../../../common/handlers/name-handler";
import { CompanySettingsHelper } from "../../../../common/helpers/company-settings/company-settings.helper";
import { SearchHelper } from "../../../../common/helpers/estimates/takeoff/search.helper";
import { AssembliesTest1Data } from "../../../../common/data-setup/estimates/takeoff/assemblies.data";
import { SearchPage } from "../../../../page-models/estimates/takeoff/search.page";
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { AddTakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/add-takeoff-item-slider.page";
import { protractor } from "protractor/built/ptor";
import { DrawingPage } from "../../../../page-models/estimates/drawings/drawings.page";

describe('Full screen takeoff, Assembly takeoff slider - pricing and labor section tests', () => {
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

    describe('US Electrical Company - Assembly takeoff slider - pricing and labor section tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'PricingAndLaborSectionTests', 'PricingAndLaborSectionTests');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
            await new NavigationHelper().DirectlyTo(PagesResources.CompanySettings);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await browser.sleep(2500);
            await new DrawingPage().clickContinueWithoutDrawingButton();
            await new EstimateTakeoffPage().clickSearchButton();
            await new SearchHelper().selectSourceAndSearch('Steel Strut 4 x Beam Clamp + Bolt + Washer', ContentSourceResources.Assemblies);
            await new SearchPage().selectassmbly(1);
            await new SearchPage().ClickTakeoffItemButton();
            await new AddTakeoffItemSliderPage().enterQuantity('10.00'+protractor.Key.ENTER);
        })

        it('should display correct price per unit and total price when assembly quantity is entered', async () => {
            const row1 = await new AddTakeoffItemSliderPage().takeoffPricingGrid.getAllCellValuesForRow(1);

            expect(row1).toEqual(Object.values(Object.values(AssembliesTest1Data.PricingGridData)));
        })

        it('should display correct labor per unit and total labor when assembly quantity is entered', async () => {
            const row1 = await new AddTakeoffItemSliderPage().takeoffLaborGrid.getAllCellValuesForRow(1);

            expect(row1).toEqual(Object.values(Object.values(AssembliesTest1Data.LaborGridData)));
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})