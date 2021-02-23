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

describe('Full screen takeoff and send quote tests', () => {
    let emailInfo;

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

    describe('Swiss Company - sent quote request', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'SendQuoteTests', 'SendQuotesId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.SwissCompany);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new NavigationHelper().DirectlyTo('/estimate-takeoff');
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItem1);
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new QuotesHelper().sendQuoteRequestToForRows('trimbleQA@gmail.com', 1);
            emailInfo = await new QuotesHelper().getEmailInfo("trimbleqa@gmail.com", "QASolihull123!");
        })

        it('should have correct sender email address', async () => {
            expect(emailInfo[0]).toEqual('qa.solihull@gmail.com');
        })

        it('should have correct subject', async () => {
            expect(emailInfo[1]).toEqual('Quote Request from qa.solihull qa.solihull');
        })

        it('should have correct email body', async () => {
            expect(emailInfo[2]).toEqual('"Hello,<br><br>I would like to request a quote for parts for an estimate I am working on. Please review the attached Excel document for the parts we would need for this job.<br><br>Please contact me if you have any questions,<br><br>Shubhada Bhalerao<br><br>shubhada_bhalerao@trimble.com<img src=\"https://u4202906.ct.sendgrid.net/wf/open?upn=IRAqOxtTCeychIEyXveaHNSsn-2B1nf92cdwnkxruHwxK4ySBIcLIxyFkKpRNe4ZSDKIYG3JWCBdUKZdyMQwc1sba-2FXbqk8JaVGq-2BCmA2jWGTPEXm3ebPwzT-2BicXea4tgF5rp0tQ-2BWLPZ0AyGJR5lhm4GiFVrE-2BGN6wI-2FkjL-2F4PSWoP-2FfVKLrtnUMC5neYqQ6tCzSpIo5FNV24-2FgB6SYv2hUvulDUTdqWkQinWLLhO2FA-3D\" alt=\"\" width=\"1\" height=\"1\" border=\"0\" style=\"height:1px !important;width:1px !important;border-width:0 !important;margin-top:0 !important;margin-bottom:0 !important;margin-right:0 !important;margin-left:0 !important;padding-top:0 !important;padding-bottom:0 !important;padding-right:0 !important;padding-left:0 !important;\"/>"');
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
            emailInfo = await new QuotesHelper().getEmailInfo("trimbleqa@gmail.com", "QASolihull123!");
        })

        it('should have correct sender email address', async () => {
            expect(emailInfo[0]).toEqual('qa.solihull@gmail.com');
        })

        it('should have correct subject', async () => {
            expect(emailInfo[1]).toEqual('Quote Request from qa.solihull qa.solihull');
        })

        it('should have correct email body', async () => {
            expect(emailInfo[2]).toEqual('"Hello,<br><br>I would like to request a quote for parts for an estimate I am working on. Please review the attached Excel document for the parts we would need for this job.<br><br>Please contact me if you have any questions,<br><br>Shubhada Bhalerao<br><br>shubhada_bhalerao@trimble.com<img src=\"https://u4202906.ct.sendgrid.net/wf/open?upn=IRAqOxtTCeychIEyXveaHNSsn-2B1nf92cdwnkxruHwxK4ySBIcLIxyFkKpRNe4ZSDKIYG3JWCBdUKZdyMQwc1sba-2FXbqk8JaVGq-2BCmA2jWGTPEXm3ebPwzT-2BicXea4tgF5rp0tQ-2BWLPZ0AyGJR5lhm4GiFVrE-2BGN6wI-2FkjL-2F4PSWoP-2FfVKLrtnUMC5neYqQ6tCzSpIo5FNV24-2FgB6SYv2hUvulDUTdqWkQinWLLhO2FA-3D\" alt=\"\" width=\"1\" height=\"1\" border=\"0\" style=\"height:1px !important;width:1px !important;border-width:0 !important;margin-top:0 !important;margin-bottom:0 !important;margin-right:0 !important;margin-left:0 !important;padding-top:0 !important;padding-bottom:0 !important;padding-right:0 !important;padding-left:0 !important;\"/>"');
        })

        afterAll(async () => {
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
            await new EstimateTakeoffPage().clickNextSummaryButton();
            await new QuotesHelper().sendQuoteRequestToForRows('trimbleQA@gmail.com', 1);
            emailInfo = await new QuotesHelper().getEmailInfo("trimbleqa@gmail.com", "QASolihull123!");
        })

        it('should have correct sender email address', async () => {
            expect(emailInfo[0]).toEqual('qa.solihull@gmail.com');
        })

        it('should have correct subject', async () => {
            expect(emailInfo[1]).toEqual('Quote Request from qa.solihull qa.solihull');
        })

        it('should have correct email body', async () => {
            expect(emailInfo[2]).toEqual('"Hello,<br><br>I would like to request a quote for parts for an estimate I am working on. Please review the attached Excel document for the parts we would need for this job.<br><br>Please contact me if you have any questions,<br><br>Shubhada Bhalerao<br><br>shubhada_bhalerao@trimble.com<img src=\"https://u4202906.ct.sendgrid.net/wf/open?upn=IRAqOxtTCeychIEyXveaHNSsn-2B1nf92cdwnkxruHwxK4ySBIcLIxyFkKpRNe4ZSDKIYG3JWCBdUKZdyMQwc1sba-2FXbqk8JaVGq-2BCmA2jWGTPEXm3ebPwzT-2BicXea4tgF5rp0tQ-2BWLPZ0AyGJR5lhm4GiFVrE-2BGN6wI-2FkjL-2F4PSWoP-2FfVKLrtnUMC5neYqQ6tCzSpIo5FNV24-2FgB6SYv2hUvulDUTdqWkQinWLLhO2FA-3D\" alt=\"\" width=\"1\" height=\"1\" border=\"0\" style=\"height:1px !important;width:1px !important;border-width:0 !important;margin-top:0 !important;margin-bottom:0 !important;margin-right:0 !important;margin-left:0 !important;padding-top:0 !important;padding-bottom:0 !important;padding-right:0 !important;padding-left:0 !important;\"/>"');
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
})