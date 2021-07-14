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
import { TakeoffHelper } from "../../../../common/helpers/estimates/takeoff/takeoff-helper";
import { Cards, LaborPage } from "../../../../page-models/estimates/closeout/labor/labor.page";
import { BreakdownFactoringPage } from "../../../../page-models/estimates/closeout/labor/breakdown-factoring.page";
import { DirectLaborPage } from "../../../../page-models/estimates/closeout/labor/direct-labor.page";
import { CloseoutPage } from "../../../../page-models/estimates/closeout/closeout.page";
import { CloseoutFinalPricingPage } from "../../../../page-models/estimates/closeout/final-pricing/closeout-final-pricing.page";
import { DrawingBreakdownUSElectricalGridColumns } from "../../../../page-models/estimates/closeout/labor/drawing-breakdown-grid-columns";
import { DrawingPage } from "../../../../page-models/estimates/drawings/drawings.page";
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";

describe('Full screen takeoff, Assemblies and closeout tests', () => {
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

    describe('US Electrical Company - Assemblies and closeout tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'AssembliesCloseoutTests', 'AssembliesCloseoutTests');
        const expectedHours = '22.304';
        const expectedTotal = '$1,351.59';
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
            await new NavigationHelper().DirectlyTo(PagesResources.CompanySettings);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await browser.sleep(2500);
            await new DrawingPage().clickContinueWithoutDrawingButton();
            await new EstimateTakeoffPage().clickSearchButton();
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.Assemblies, 'Steel Strut 4 x Beam Clamp + Bolt + Washer', '10.00');
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.Assemblies, 'Steel Strut 4 x Beam Clamp + Bolt + Washer', '5.00');
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.Assemblies, 'Steel 4 x Beam Clamp + Bolt + Washer', '2.00');
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.TradeService, 'BH-502', '10.00');

            await new NavigationHelper().DirectlyTo(PagesResources.Closeout);
        })

        it('should display correct total hours on Direct Labor card', async () => {
            await browser.sleep(3500);
            expect(await new LaborPage().getHours(Cards.DirectLabor)).toEqual(expectedHours);
        })

        it('should display correct values on direct labor page', async () => {
            await new LaborPage().ClickDirectLaborStartButton();
            await browser.sleep(2500);
            expect(await new DirectLaborPage().getTotalHours()).toEqual(expectedHours);
            expect(await new CloseoutPage().getTotalLaborHours()).toEqual(expectedHours);
            expect(await new CloseoutPage().getEstimateTotal()).toEqual(expectedTotal);
            await new CloseoutPage().clickLaborTab();
        })

        it('should display correct values on breakdown factoring page', async () => {
            await new LaborPage().ClickBreakdownFactoringStartButton();
            await browser.sleep(1000);
            expect(await new BreakdownFactoringPage().globalFactorGrid.getAllCellValuesForRow(0)).toEqual([expectedHours,'1.000','0.000',expectedHours]);
            expect(await new CloseoutPage().getTotalLaborHours()).toEqual(expectedHours);
            expect(await new CloseoutPage().getEstimateTotal()).toEqual(expectedTotal);

            await new BreakdownFactoringPage().ClickAddABreakdownButton();
            await new BreakdownFactoringPage().SelectDrawingFromBreakdownDropdown();
            await browser.sleep(2000);
            expect(await new BreakdownFactoringPage().drawingBreakdownGrid.getValueInGridCell(0, DrawingBreakdownUSElectricalGridColumns.InitialHours)).toEqual(expectedHours);
            expect(await new BreakdownFactoringPage().drawingBreakdownGrid.getValueInGridCell(0, DrawingBreakdownUSElectricalGridColumns.TotalDrawingHours)).toEqual(expectedHours);
            await new CloseoutPage().clickLaborTab();
        })

        it('should display correct values on final pricing page - material section', async () => {
            await new CloseoutPage().clickFinalPricingTab();
            expect(await new CloseoutFinalPricingPage().getMaterialSubTotal()).toEqual(expectedTotal);
            expect(await new CloseoutFinalPricingPage().getMaterialTotal()).toEqual(expectedTotal);
            expect(await new CloseoutPage().getTotalLaborHours()).toEqual(expectedHours);
            expect(await new CloseoutPage().getEstimateTotal()).toEqual(expectedTotal);
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})