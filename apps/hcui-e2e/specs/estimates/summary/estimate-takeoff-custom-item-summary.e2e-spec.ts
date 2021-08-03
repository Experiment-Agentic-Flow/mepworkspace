import { browser } from "protractor";
import { EstimatesHelper } from "../../../common/helpers/estimates/estimates.helper";
import { estimateUK, estimateSwissFrench, estimateUS } from "../../../common/data-setup/estimates/create-estimate.data";
import { CustomerHelper } from "../../../common/helpers/common/customer.helper";
import { NavigationHelper } from "../../../common/helpers/common/navigation.helper";
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { NameHandler } from "../../../common/handlers/name-handler";
import { SwissCustomItem1, UKCustomItem1, USCustomItem1, USMechCustomItem1 } from "../../../common/data-setup/estimates/takeoff/custom-item.data";
import { CreateCustomItemHelper } from "../../../common/helpers/estimates/takeoff/create-custom-item.helper";
import { SummaryPage } from "../../../page-models/estimates/summary/summary.page";
import { EstimateTakeoffPage } from "../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { CompanySettingsHelper } from "../../../common/helpers/company-settings/company-settings.helper";
import { DrawingsPage } from "../../../page-models/estimates/estimate-setup/drawings.page";

describe('Full screen takeoff , Custom Item and Summary Tests', () => {
    beforeAll(async () => {
        if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
            await new NavigationHelper().LogonToSite(
                browser.params.regionLogin.email,
                browser.params.regionLogin.password
            );
        } else {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
        }
    })

    describe('Swiss Company - Full screen takeoff, Custom Item and Summary Tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'CustomItemTests', 'CustomItemsId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.CHMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
        })

        beforeEach(async ()=>{
            await browser.sleep(1500);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await browser.sleep(1500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItem1);
        })

        it('should display correct column values on summary page of custom item - takeoff from full screeen takeoff page', async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await browser.sleep(2000);
            const cellValuesForRow = await new SummaryPage().gridSwiss.getAllCellValuesForRow(0);
            expect(cellValuesForRow).toEqual(Object.values(SwissCustomItem1).slice(0,13));
        })

        afterAll(async ()=>{
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('UK Company - Full screen takeoff, Custom Item and Summary Tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'CustomItemTests', 'CustomItemsId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
        })

        beforeEach(async ()=>{
            await browser.sleep(1500);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await browser.sleep(1500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItem1);
        })

        it('should display correct column values on summary page of custom item - takeoff from full screeen takeoff page', async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await browser.sleep(1500);
            expect(await new SummaryPage().gridUK.getAllCellValuesForRow(0)).toEqual(Object.values(UKCustomItem1).slice(0,15));
        })

        afterAll(async ()=>{
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Electrical Company - Full screen takeoff, Custom Item and Summary Tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'CustomItemTests', 'CustomItemsId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USElec);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
        })

        beforeEach(async ()=>{
            await browser.sleep(1500);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await browser.sleep(1500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItem1);
        })

        it('should display correct column values on summary page of custom item - takeoff from full screeen takeoff page', async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await browser.sleep(1500);
            const cellValuesForRow = await new SummaryPage().gridUSElectrical.getAllCellValuesForRow(0);
            expect(cellValuesForRow).toEqual(Object.values(USCustomItem1).slice(0,15));
        })

        afterAll(async ()=>{
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Mechanical Company - Full screen takeoff, Custom Item and Summary Tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'CustomItemTests', 'CustomItemsId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
        })

        beforeEach(async ()=>{
            await browser.sleep(1500);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await browser.sleep(1500);
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USMechCustomItem1);
        })

        it('should display correct column values on summary page of custom item - takeoff from full screeen takeoff page', async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await browser.sleep(1500);
            const cellValuesForRow = await new SummaryPage().gridUSMechanical.getAllCellValuesForRow(0);
            expect(cellValuesForRow).toEqual(Object.values(USMechCustomItem1).slice(0,15));
        })

        afterAll(async ()=>{
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})