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
import { TakeoffHelper } from "../../../../common/helpers/estimates/takeoff/takeoff-helper";
import { DrawingPage } from "../../../../page-models/estimates/drawings/drawings.page";

describe('Full screen takeoff, Commit assemblies and roll up items tests', () => {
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

    describe('US Electrical Company - Commit Assemblies and roll up items tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'CommitAssembliesRollUpTests', 'CommitAssembliesRollUpTestsId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
            await new NavigationHelper().DirectlyTo(PagesResources.CompanySettings);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingPage().clickContinueWithoutDrawingButton();
            await new EstimateTakeoffPage().clickSearchButton();
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.Assemblies, 'Steel Strut 4 x Beam Clamp + Bolt + Washer', '10.00');
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.Assemblies, 'Steel Strut 4 x Beam Clamp + Bolt + Washer', '5.00');
        })

        it('should display correct number of rows in audit trail grid', async () => {
            await new EstimateTakeoffPage().clickAuditTrailButton();
            await browser.sleep(1500);
            expect(await new AuditTrailPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(2);
        })

        it('should display correct items in audit trail grid', async () => {
            expect(await new AuditTrailPage().gridUSElectrical.getAllCellValuesForRow(1)).toEqual(AuditTrailTest1Data.AuditTrailGridItem2);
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

            expect(row1).toEqual(AssembliesTest1Data.RolledUpSummaryItem1);
            expect(row2).toEqual(AssembliesTest1Data.RolledUpSummaryItem2);
            expect(row3).toEqual(AssembliesTest1Data.RolledUpSummaryItem3);
            expect(row4).toEqual(AssembliesTest1Data.RolledUpSummaryItem4);
            expect(row5).toEqual(AssembliesTest1Data.RolledUpSummaryItem5);
            expect(row6).toEqual(AssembliesTest1Data.RolledUpSummaryItem6);
        })

        it('should display correct total price on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterPriceTotal()).toEqual('$1,159.29'); //1159.27
        })

        it('should display correct total labor on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterLaborTotal()).toEqual('20.400');
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})