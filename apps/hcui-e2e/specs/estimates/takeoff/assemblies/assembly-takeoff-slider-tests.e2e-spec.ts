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
import { CommitAssembliesTest1Data } from "../../../../common/data-setup/estimates/takeoff/assemblies.data";
import { SearchPage } from "../../../../page-models/estimates/takeoff/search.page";
import { AddTakeoffItemSliderPage } from "../../../../page-models/estimates/takeoff/add-takeoff-item-slider.page";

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
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo(PagesResources.EstimateTakeoff);
            await new SearchHelper().selectContentSource(ContentSourceResources.Assemblies);
            await new SearchHelper().searchAndTakeoffFirstRow('Steel', '10.00');
            await new SearchPage().ClickTakeoffItemButton();
        })

        it('should display correct assembly description in the takeoff assembly slider', async () => {
            expect(await new AddTakeoffItemSliderPage().getAssemblyName()).toEqual(CommitAssembliesTest1Data.AssemblyName);
        })

        it('should display correct number of rows in the assemby details grid in the takeoff assembly slider', async () => {
            expect(await new AddTakeoffItemSliderPage().grid.getNumberOfAllDataRows()).toEqual(7);
        })

        it('should display correct assembly details in the takeoff assembly slider', async () => {
            const row1 = await new AddTakeoffItemSliderPage().grid.getAllCellValuesForRow(1);
            const row2 = await new AddTakeoffItemSliderPage().grid.getAllCellValuesForRow(2);
            const row3 = await new AddTakeoffItemSliderPage().grid.getAllCellValuesForRow(3);
            const row4 = await new AddTakeoffItemSliderPage().grid.getAllCellValuesForRow(4);
            const row5 = await new AddTakeoffItemSliderPage().grid.getAllCellValuesForRow(5);
            const row6 = await new AddTakeoffItemSliderPage().grid.getAllCellValuesForRow(6);
            const row7 = await new AddTakeoffItemSliderPage().grid.getAllCellValuesForRow(7);

            expect(row1).toEqual(CommitAssembliesTest1Data.AssemblyDetailsGridItem1);
            expect(row2).toEqual(CommitAssembliesTest1Data.AssemblyDetailsGridItem2);
            expect(row3).toEqual(CommitAssembliesTest1Data.AssemblyDetailsGridItem3);
            expect(row4).toEqual(CommitAssembliesTest1Data.AssemblyDetailsGridItem4);
            expect(row5).toEqual(CommitAssembliesTest1Data.AssemblyDetailsGridItem5);
            expect(row6).toEqual(CommitAssembliesTest1Data.AssemblyDetailsGridItem6);
            expect(row7).toEqual(CommitAssembliesTest1Data.AssemblyDetailsGridItem7);
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})