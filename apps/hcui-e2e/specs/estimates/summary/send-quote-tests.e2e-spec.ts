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
import { EstimateTakeoffPage } from "../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { QuotesHelper } from "../../../common/helpers/estimates/summary/quotes.helper";
import { MailHelper } from "../../../common/helpers/estimates/summary/mail.helper";
import { CompanySettingsHelper } from "../../../common/helpers/company-settings/company-settings.helper";

describe('Full screen takeoff and send quote tests', () => {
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

    describe('Swiss Company - Full screen takeoff and send quote tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'SendQuoteTests', 'SendQuotesId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.SwissCompany);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItem1);
        })

        beforeEach(async ()=>{
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new QuotesHelper().sendQuoteRequestForRows('trimbleQA@gmail.com', 1);
        })

        it('should send correct subject', async () => {
            const email = new MailHelper().getLastEmail();
            console.log(email)
        })

        afterAll(async ()=>{
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('UK Company - Full screen takeoff and send quote tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'SendQuoteTests', 'SendQuotesId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKCompany);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItem1);
        })

        beforeEach(async ()=>{
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new QuotesHelper().sendQuoteRequestForRows('trimbleQA@gmail.com', 1);
        })

        it('should send correct subject', async () => {
            const email = new MailHelper().getLastEmail();
            console.log(email)
        })

        afterAll(async ()=>{
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Electrical Company - Full screen takeoff and send quote tests', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'SendQuoteTests', 'SendQuotesId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItem1);
        })

        beforeEach(async ()=>{
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new QuotesHelper().sendQuoteRequestForRows('trimbleQA@gmail.com', 1);
        })

        it('should send correct subject', async () => {
            const email = new MailHelper().getLastEmail();
            console.log(email)
        })

        afterAll(async ()=>{
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})