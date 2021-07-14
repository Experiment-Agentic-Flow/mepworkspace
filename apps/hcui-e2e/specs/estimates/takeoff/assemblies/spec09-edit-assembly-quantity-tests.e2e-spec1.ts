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
import { SummaryPage } from "../../../../page-models/estimates/summary/summary.page";
import { AssembliesTest1Data } from "../../../../common/data-setup/estimates/takeoff/assemblies.data";
import { AuditTrailPage } from "../../../../page-models/estimates/takeoff/audit-trail/audit-trail.page";
import { AuditTrailTest1Data } from "../../../../common/data-setup/estimates/takeoff/audit-trail.data";
import { TakeoffHelper } from "../../../../common/helpers/estimates/takeoff/takeoff-helper";
import { AuditTrailGridUSElectricalColumns } from "../../../../page-models/estimates/takeoff/audit-trail/audit-trail-grid.columns";
import { protractor } from "protractor/built/ptor";
import { DrawingPage } from "../../../../page-models/estimates/drawings/drawings.page";

describe('Full screen takeoff, Edit assemblies tests', () => {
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

    describe('US Electrical Company - Edit Assemblies tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'EditAssembliesTests', 'EditAssembliesTestsId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
            await new NavigationHelper().DirectlyTo(PagesResources.CompanySettings);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await browser.sleep(2500);
            await new DrawingPage().clickContinueWithoutDrawingButton();
            await new EstimateTakeoffPage().clickSearchButton();
            await new TakeoffHelper().takeoffSearchedItem(ContentSourceResources.Assemblies, 'Steel Strut 4 x Beam Clamp + Bolt + Washer', '10.00');
            await new EstimateTakeoffPage().clickAuditTrailButton();
            await browser.sleep(2000);
            await new AuditTrailPage().gridUSElectrical.enterNewValueInGridCell(1,AuditTrailGridUSElectricalColumns.Quantity, '5.00', protractor.Key.ENTER);
            await browser.sleep(3000);
        })

        it('should display correct column values in audit trail grid when assembly quantity is changed', async () => {
            expect(await new AuditTrailPage().gridUSElectrical.getAllCellValuesForRow(1)).toEqual(AuditTrailTest1Data.AudiTrailGridEditedItem1);
        })

        it('should display correct column values for all rows in summary grid', async () => {
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new SummaryPage().sortSizeColumn();

            const row1 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(1);
            const row2 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(2);
            const row3 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(3);
            const row4 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(4);
            const row5 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(5);
            const row6 = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(6);

            expect(row1).toEqual(AssembliesTest1Data.EditedQuantitySummaryItem1);
            expect(row2).toEqual(AssembliesTest1Data.EditedQuantitySummaryItem2);
            expect(row3).toEqual(AssembliesTest1Data.EditedQuantitySummaryItem3);
            expect(row4).toEqual(AssembliesTest1Data.EditedQuantitySummaryItem4);
            expect(row5).toEqual(AssembliesTest1Data.EditedQuantitySummaryItem5);
            expect(row6).toEqual(AssembliesTest1Data.EditedQuantitySummaryItem6);
        })

        it('should display correct total price on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterPriceTotal()).toEqual('$386.42'); //=386.43 ? 
        })

        it('should display correct total labor on the footer of the summary page', async () => {
            expect(await new SummaryPage().getFooterLaborTotal()).toEqual('6.800');
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})