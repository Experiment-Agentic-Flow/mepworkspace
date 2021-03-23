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
import { EstimateTakeoffPage } from "../../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { SearchHelper } from "../../../../common/helpers/estimates/takeoff/search.helper";
import { SummaryPage } from "../../../../page-models/estimates/summary/summary.page";
import { AssembliesTest1Data } from "../../../../common/data-setup/estimates/takeoff/assemblies.data";
import { AuditTrailPage } from "../../../../page-models/estimates/takeoff/audit-trail/audit-trail.page";
import { AuditTrailTest1Data } from "../../../../common/data-setup/estimates/takeoff/audit-trail.data";
import { deleteEstimate } from "../../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { SearchPage } from "../../../../page-models/estimates/takeoff/search.page";

describe('Full screen takeoff, Roll up common items from different assemblies tests', () => {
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

    describe('US Electrical Company - Roll up common items from different assemblies tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'RollUpDifferentAssembliesTests', 'RollUpDifferentAssembliesId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
            await browser.sleep(1500);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo(PagesResources.EstimateTakeoff);
            await new SearchHelper().selectSourceAndSearch('Steel Strut 4 x Beam Clamp + Bolt + Washer', ContentSourceResources.Assemblies);
            await new SearchHelper().selectAndTakeoff('10.00');
            await new SearchPage().enterSearchText('Steel 4 x Beam Clamp + Bolt + Washer');
            await browser.sleep(2500);
            await new SearchHelper().selectAndTakeoff('2.00');
            await browser.sleep(2500);
        })

        it('should display correct number of rows in audit trail grid', async () => {
            await new EstimateTakeoffPage().clickAuditTrailButton();
            await browser.sleep(1500);
            expect(await new AuditTrailPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(2);
        })

        it('should display correct items in audit trail grid', async () => {
            expect(await new AuditTrailPage().gridUSElectrical.getAllCellValuesForRow(1)).toEqual(AuditTrailTest1Data.AuditTrailGridItem4);
            expect(await new AuditTrailPage().gridUSElectrical.getAllCellValuesForRow(2)).toEqual(AuditTrailTest1Data.AuditTrailGridItem1);
        })

        it('should display correct number of items in summary grid', async () => {
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new SummaryPage().sortSizeColumn();
            expect(await new SummaryPage().grid.getNumberOfAllDataRows()).toEqual(6);
        })

        it('should roll up items in assemblies and display correct items in summary grid', async () => {
            const row1 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(1);
            const row2 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(2);
            const row3 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(3);
            const row4 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(4);
            const row5 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(5);
            const row6 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(6);

            expect(row1).toEqual(AssembliesTest1Data.DifferentAssembliesRolledUpItem1);
            expect(row2).toEqual(AssembliesTest1Data.DifferentAssembliesRolledUpItem2);
            expect(row3).toEqual(AssembliesTest1Data.SummaryItem3);
            expect(row4).toEqual(AssembliesTest1Data.SummaryItem4);
            expect(row5).toEqual(AssembliesTest1Data.SummaryItem5);
            expect(row6).toEqual(AssembliesTest1Data.DifferentAssembliesRolledUpItem6);
        })

        // it('should display correct total price on the footer of the summary page', async () => {
        //     expect(await new SummaryPage().getFooterPriceTotal()).toEqual('$1,159.28');
        // })

        // it('should display correct total labor on the footer of the summary page', async () => {
        //     expect(await new SummaryPage().getFooterLaborTotal()).toEqual('20.400');
        // })

        afterAll(async () => {
            await deleteEstimate([testEstimate.estimateName]);
        })
    })
})