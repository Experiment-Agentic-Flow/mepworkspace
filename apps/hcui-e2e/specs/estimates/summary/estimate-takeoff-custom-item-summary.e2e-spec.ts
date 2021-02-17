import { browser } from "protractor";
import { EstimatesHelper } from "../../../common/helpers/estimates/estimates.helper";
import { estimateUK, estimateSwissFrench, estimateUS } from "../../../common/data-setup/estimates/create-estimate.data";
import { CustomerHelper } from "../../../common/helpers/common/customer.helper";
import { NavigationHelper } from "../../../common/helpers/common/navigation.helper";
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { NameHandler } from "../../../common/handlers/name-handler";
import { SwissCustomItem1, UKCustomItem1, USCustomItem1 } from "../../../common/data-setup/estimates/takeoff/custom-item.data";
import { CreateCustomItemHelper } from "../../../common/helpers/estimates/takeoff/create-custom-item.helper";
import { SummaryPage } from "../../../page-models/estimates/summary/summary.page";
import { EstimateTakeoffPage } from "../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { CompanySettingsHelper } from "../../../common/helpers/company-settings/company-settings.helper";

describe('Full screen takeoff , Custom Item and Summary Tests', () => {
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

    describe('Swiss Company - Full screen takeoff, Custom Item and Summary Tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'CustomItemTests', 'CustomItemsId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.SwissCompany);
            await new EstimatesHelper().createNewEstimate(testEstimate);
        })

        beforeEach(async ()=>{
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItem1);
        })

        it('should display correct column values on summary page of custom item - takeoff from full screeen takeoff page', async () => {
            await new EstimateTakeoffPage().clickNextSummaryButton();
            const cellValuesForRow = await new SummaryPage().gridSwiss.getAllCellValuesForRow(0);
            expect(cellValuesForRow).toEqual([
                SwissCustomItem1.CatalogNumber,
                SwissCustomItem1.ItemDescription,
                SwissCustomItem1.Manufacturer,
                SwissCustomItem1.Quantity,
                SwissCustomItem1.Price,
                SwissCustomItem1.DiscountMultiplier,
                SwissCustomItem1.NetPrice,
                SwissCustomItem1.Labor,
                SwissCustomItem1.PriceTabPricePerLaborUnit,
                SwissCustomItem1.TotalPrice,
                SwissCustomItem1.TotalLabor
            ])
        })

        afterAll(async ()=>{
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('UK Company - Full screen takeoff, Custom Item and Summary Tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'CustomItemTests', 'CustomItemsId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKCompany);
            await new EstimatesHelper().createNewEstimate(testEstimate);
        })

        beforeEach(async ()=>{
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItem1);
        })

        it('should display correct column values on summary page of custom item - takeoff from full screeen takeoff page', async () => {
            await new EstimateTakeoffPage().clickNextSummaryButton();
            const cellValuesForRow = await new SummaryPage().gridUK.getAllCellValuesForRow(0);
            expect(cellValuesForRow).toEqual([
                UKCustomItem1.ItemType,
                UKCustomItem1.CatalogNumber,
                UKCustomItem1.ItemDescription,
                UKCustomItem1.SizeOne+'x'+UKCustomItem1.SizeTwo+'x'+UKCustomItem1.SizeThree,
                UKCustomItem1.Manufacturer,
                UKCustomItem1.Quantity,
                UKCustomItem1.Price,
                UKCustomItem1.DiscountMultiplier,
                UKCustomItem1.NetPrice,
                UKCustomItem1.Labor,
                UKCustomItem1.PriceTabPricePerLaborUnit,
                UKCustomItem1.TotalPrice,
                UKCustomItem1.TotalLabor
            ])
        })

        afterAll(async ()=>{
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Electrical Company - Full screen takeoff, Custom Item and Summary Tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'CustomItemTests', 'CustomItemsId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
        })

        beforeEach(async ()=>{
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItem1);
        })

        it('should display correct column values on summary page of custom item - takeoff from full screeen takeoff page', async () => {
            await new EstimateTakeoffPage().clickNextSummaryButton();
            const cellValuesForRow = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(0);
            expect(cellValuesForRow).toEqual([
                USCustomItem1.ItemType,
                USCustomItem1.CatalogNumber,
                USCustomItem1.ItemDescription,
                USCustomItem1.SizeOne+'x'+USCustomItem1.SizeTwo+'x'+USCustomItem1.SizeThree,
                USCustomItem1.Manufacturer,
                USCustomItem1.Quantity,
                USCustomItem1.Price,
                USCustomItem1.DiscountMultiplier,
                USCustomItem1.NetPrice,
                USCustomItem1.Labor,
                USCustomItem1.PriceTabPricePerLaborUnit,
                USCustomItem1.TotalPrice,
                USCustomItem1.TotalLabor
            ])
        })

        afterAll(async ()=>{
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Mechanical);
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})