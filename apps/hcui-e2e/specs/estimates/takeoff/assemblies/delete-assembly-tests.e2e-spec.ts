import { browser } from "protractor";
import { EstimatesHelper } from "../../../../common/helpers/estimates/estimates.helper";
import { estimateUK, estimateUS } from "../../../../common/data-setup/estimates/create-estimate.data";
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
import { CommitAssembliesTest1Data } from "../../../../common/data-setup/estimates/takeoff/assemblies.data";
import { SearchPage } from "../../../../page-models/estimates/takeoff/search.page";
import { AuditTrailPage } from "../../../../page-models/estimates/takeoff/audit-trail/audit-trail.page";
import { AuditTrailTest1Data } from "../../../../common/data-setup/estimates/takeoff/audit-trail.data";

describe('Full screen takeoff, Delete assemblies tests', () => {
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

    describe('US Electrical Company - Commit Assemblies tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'CommitAssembliesSummaryTests', 'CommitAssembliesSummaryTestsId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo(PagesResources.EstimateTakeoff);
            await new SearchHelper().selectContentSource(ContentSourceResources.Assemblies);
            await new SearchHelper().searchAndTakeoffFirstRow('Steel Strut 4 x Beam Clamp + Bolt + Washer', '10.00');
            await new EstimateTakeoffPage().clickAuditTrailButton();
            await browser.sleep(1500);
            await new AuditTrailPage().deleteItem(1);
        })

        it('should not display deleted assembly in audit trail grid', async () => {
            expect(await new AuditTrailPage().gridUSElectrical.getNumberOfAllDataRows()).toEqual(0);
        })

        it('should not display deleted items in assembly in summary grid', async () => {
            await new EstimateTakeoffPage().clickNextSummaryButton();
            expect(await new SummaryPage().grid.getNumberOfAllDataRows()).toEqual(0);
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})