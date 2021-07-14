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
import { AddTakeoffItemSliderPage, AssemblyDetailsGrid } from "../../../../page-models/estimates/takeoff/add-takeoff-item-slider.page";
import { AssemblyDetailsGridColumns } from "../../../../page-models/estimates/takeoff/assembly-details-grid.columns";
import { protractor } from "protractor/built/ptor";
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { DrawingPage } from "../../../../page-models/estimates/drawings/drawings.page";

describe('Full screen takeoff, Assembly takeoff slider tests', () => {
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

    describe('US Electrical Company - Assembly takeoff slider tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'AssemblyTakeoffSliderTests', 'AssemblyTakeoffSliderId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
            await new NavigationHelper().DirectlyTo(PagesResources.CompanySettings);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingPage().clickContinueWithoutDrawingButton();
            await new EstimateTakeoffPage().clickSearchButton();
            await new SearchHelper().selectSourceAndSearch('Steel Strut 4 x Beam Clamp + Bolt + Washer', ContentSourceResources.Assemblies);
            await new SearchPage().selectassmbly(1);
            await new SearchPage().ClickTakeoffItemButton();
        })

        it('should display correct assembly description in the takeoff assembly slider', async () => {
            expect(await new AddTakeoffItemSliderPage().getAssemblyName()).toEqual(AssembliesTest1Data.AssemblyName);
        })

        it('should display correct number of rows in the assemby details grid in the takeoff assembly slider', async () => {
            expect(await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getNumberOfAllDataRows()).toEqual(7);
        })

        it('should display correct assembly details in the takeoff assembly slider', async () => {
            const row1 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(1);
            const row2 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(2);
            const row3 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(3);
            const row4 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(4);
            const row5 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(5);
            const row6 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(6);
            const row7 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(7);

            expect(row1).toEqual(Object.values(AssembliesTest1Data.AssemblyDetailsGridItem1).slice(0,3));
            expect(row2).toEqual(Object.values(AssembliesTest1Data.AssemblyDetailsGridItem2).slice(0,3));
            expect(row3).toEqual(Object.values(AssembliesTest1Data.AssemblyDetailsGridItem3).slice(0,3));
            expect(row4).toEqual(Object.values(AssembliesTest1Data.AssemblyDetailsGridItem4).slice(0,3));
            expect(row5).toEqual(Object.values(AssembliesTest1Data.AssemblyDetailsGridItem5).slice(0,3));
            expect(row6).toEqual(Object.values(AssembliesTest1Data.AssemblyDetailsGridItem6).slice(0,3));
            expect(row7).toEqual(Object.values(AssembliesTest1Data.AssemblyDetailsGridItem7).slice(0,3));
        })

        it('should display correct total is assembly details grid when assembly quantity is entered', async () => {
            await new AddTakeoffItemSliderPage().enterQuantity('4.00'+protractor.Key.ENTER);
            
            const row1 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(1);
            const row2 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(2);
            const row3 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(3);
            const row4 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(4);
            const row5 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(5);
            const row6 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(6);
            const row7 = await new AddTakeoffItemSliderPage().assemblyDetailsGrid.getAllCellValuesForRow(7);

            expect(row1).toEqual(Object.values([
                AssembliesTest1Data.AssemblyDetailsGridItem1.ItemDescription, AssembliesTest1Data.AssemblyDetailsGridItem1.Quantity, AssembliesTest1Data.AssemblyDetailsGridItem1.CalculatedTotal
            ]));
            expect(row2).toEqual(Object.values([
                AssembliesTest1Data.AssemblyDetailsGridItem2.ItemDescription, AssembliesTest1Data.AssemblyDetailsGridItem2.Quantity, AssembliesTest1Data.AssemblyDetailsGridItem2.CalculatedTotal
            ]));
            expect(row3).toEqual(Object.values(Object.values([
                AssembliesTest1Data.AssemblyDetailsGridItem3.ItemDescription, AssembliesTest1Data.AssemblyDetailsGridItem3.Quantity, AssembliesTest1Data.AssemblyDetailsGridItem3.CalculatedTotal
            ])));
            expect(row4).toEqual(Object.values(Object.values([
                AssembliesTest1Data.AssemblyDetailsGridItem4.ItemDescription, AssembliesTest1Data.AssemblyDetailsGridItem4.Quantity, AssembliesTest1Data.AssemblyDetailsGridItem4.CalculatedTotal
            ])));
            expect(row5).toEqual(Object.values(Object.values([
                AssembliesTest1Data.AssemblyDetailsGridItem5.ItemDescription, AssembliesTest1Data.AssemblyDetailsGridItem5.Quantity, AssembliesTest1Data.AssemblyDetailsGridItem5.CalculatedTotal
            ])));
            expect(row6).toEqual(Object.values(Object.values([
                AssembliesTest1Data.AssemblyDetailsGridItem6.ItemDescription, AssembliesTest1Data.AssemblyDetailsGridItem6.Quantity, AssembliesTest1Data.AssemblyDetailsGridItem6.CalculatedTotal
            ])));
            expect(row7).toEqual(Object.values(Object.values([
                AssembliesTest1Data.AssemblyDetailsGridItem7.ItemDescription, AssembliesTest1Data.AssemblyDetailsGridItem7.Quantity, AssembliesTest1Data.AssemblyDetailsGridItem7.CalculatedTotal
            ])));
          
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})