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
import { CompanySettingsHelper } from "../../../common/helpers/company-settings/company-settings.helper";
import { EmailHelper } from "../../../common/helpers/estimates/summary/email.helper";

const notifier = require('mail-notifier');

describe('Full screen takeoff and send quote tests', () => {
    let emailInfo;
    let notifierClient;

    beforeAll(async () => {
        const imap = await new EmailHelper().setUpImap("trimbleQA@gmail.com",'QASolihull123!');
        notifierClient = notifier(imap);

        if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
            await new NavigationHelper().LogonToSite(
                browser.params.login.username,
                browser.params.login.password
            );
        } else {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
        }
    })

    describe('Swiss(French) Company - sent quote request', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'SendQuoteTests', 'SendQuotesId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.SwissCompany);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItem1);
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new QuotesHelper().sendQuoteRequestToForRows('trimbleQA@gmail.com', 1);
            emailInfo = await new EmailHelper().getEmailInfo(notifierClient);
        })

        it('should have correct sender email address', async () => {
            expect(emailInfo[0]).toEqual('qa.solihull@gmail.com');
        })

        it('should have correct subject', async () => {
            expect(emailInfo[1]).toEqual('Quote Request from qa.solihull qa.solihull');
        })

        it('should have correct email body', async () => {
            expect(emailInfo[2]).toEqual('"Hello,I would like to request a quote for parts for an estimate I am working on. Please review the attached Excel document for the parts we would need for this job.Please contact me if you have any questions,qa.solihull qa.solihullqa.solihull@gmail.com"');
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('UK Company - sent quote request', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'SendQuoteTests', 'SendQuotesId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKCompany);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItem1);
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new QuotesHelper().sendQuoteRequestToForRows('trimbleQA@gmail.com', 1);
            emailInfo = await new EmailHelper().getEmailInfo(notifierClient);
        })

        it('should have correct sender email address', async () => {
            expect(emailInfo[0]).toEqual('qa.solihull@gmail.com');
        })

        it('should have correct subject', async () => {
            expect(emailInfo[1]).toEqual('Quote Request from qa.solihull qa.solihull');
        })

        it('should have correct email body', async () => {
            expect(emailInfo[2]).toEqual('"Hello,I would like to request a quote for parts for an estimate I am working on. ' +
            'Please review the attached Excel document for the parts we would need for this job.Please contact me if you have any questions,qa.solihull qa.solihullqa.solihull@gmail.com"');
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Electrical Company - sent quote request', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'SendQuoteTests', 'SendQuotesId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USCompany);
            await new CompanySettingsHelper().selectIndustry(CompanySettingsResources.Electrical);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItem1);
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new QuotesHelper().sendQuoteRequestToForRows('trimbleQA@gmail.com', 1);
            emailInfo = await new EmailHelper().getEmailInfo(notifierClient);
        })

        it('should have correct sender email address', async () => {
            expect(emailInfo[0]).toEqual('qa.solihull@gmail.com');
        })

        it('should have correct subject', async () => {
            expect(emailInfo[1]).toEqual('Quote Request from qa.solihull qa.solihull');
        })

        it('should have correct email body', async () => {
            expect(emailInfo[2]).toEqual('"Hello,I would like to request a quote for parts for an estimate I am working on. Please review the attached Excel document for the parts we would need for this job.Please contact me if you have any questions,qa.solihull qa.solihullqa.solihull@gmail.com"');
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})