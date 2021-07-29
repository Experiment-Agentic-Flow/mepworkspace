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
import { EstimateTakeoffPage } from "../../../page-models/estimates/takeoff/estimate-takeoff.page";
import { QuotesHelper } from "../../../common/helpers/estimates/summary/quotes.helper";
import { CompanySettingsHelper } from "../../../common/helpers/company-settings/company-settings.helper";
import { EmailHelper } from "../../../common/helpers/estimates/summary/email.helper";
import { DrawingsPage } from "../../../page-models/estimates/estimate-setup/drawings.page";

const notifier = require('mail-notifier');

describe('Full screen takeoff and send quote tests', () => {
    let emailInfo;
    let notifierClient;

    beforeAll(async () => {
        const imap = await new EmailHelper().setUpImap("trimbleautoqa@gmail.com",'QASolihull123!');
        notifierClient = notifier(imap);

        if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
            await new NavigationHelper().LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
        } else {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
        }
    })

    describe('Swiss(French) Company - sent quote request', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateSwissFrench, 'SendQuoteTests', 'SendQuotesId');
        beforeAll(async () => {
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.CHMech);
            await browser.sleep(10000);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(SwissCustomItem1);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await browser.sleep(2500);
            await new QuotesHelper().sendQuoteRequestToForRows('TEST', 'trimbleautoqa@gmail.com', 1);
            emailInfo = await new EmailHelper().getEmailInfo(notifierClient);
            await browser.sleep(2500);
        })

        it('should have correct sender email address', async () => {
            expect(emailInfo[0]).toEqual(''+browser.params.regionLogin.username);
        })

        it('should have correct subject', async () => {
            expect(emailInfo[1]).toEqual('Quote Request from '+CompanySettingsResources.CHMech);
        })

        it('should have correct email body', async () => {
            expect(emailInfo[2].includes('"Hello,I would like to request a quote for parts for an estimate I am working on. Please review the attached Excel document for the parts we would need for this job.Please contact me if you have any questions,"'));
        })

        it('default attachment should have correct columns', async () => {
            const worksheet = await new EmailHelper().getWorksheetInDefaultAttachment(emailInfo[3]);
            const columnsHeadings = await new EmailHelper().getColumnsInAttachedFile(worksheet)
            expect(columnsHeadings).toEqual(['Item Type','Item Description', 'Size', 'Qty', 'Price', 'Total']);
        })

        it('default attachment should have correct column values', async () => {
            const worksheet = await new EmailHelper().getWorksheetInDefaultAttachment(emailInfo[3]);
            const columnValues = await new EmailHelper().getColumnValuesInAttachedFile(worksheet)
            expect(columnValues).toEqual([null, SwissCustomItem1.ItemDescription, null, '5', null, null]);
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('UK Company - sent quote request', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUK, 'SendQuoteTests', 'SendQuotesId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await browser.sleep(10000);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UKMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(UKCustomItem1);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await browser.sleep(2500);
            await new QuotesHelper().sendQuoteRequestToForRows('TEST','trimbleautoqa@gmail.com', 1);
            emailInfo = await new EmailHelper().getEmailInfo(notifierClient);
            await browser.sleep(2500);
        })

        it('should have correct sender email address', async () => {
            expect(emailInfo[0]).toEqual(''+browser.params.regionLogin.username);
        })

        it('should have correct subject', async () => {
            expect(emailInfo[1]).toEqual('Quote Request from '+CompanySettingsResources.UKMech);
        })

        it('should have correct email body', async () => {
            expect(emailInfo[2].includes('"Hello,I would like to request a quote for parts for an estimate I am working on. Please review the attached Excel document for the parts we would need for this job.Please contact me if you have any questions,"'));
        })

        it('default attachment should have correct columns', async () => {
            const worksheet = await new EmailHelper().getWorksheetInDefaultAttachment(emailInfo[3]);
            const columnsHeadings = await new EmailHelper().getColumnsInAttachedFile(worksheet)
            expect(columnsHeadings).toEqual(['Item Type','Item Description', 'Size', 'Qty', 'Price', 'Total']);
        })

        it('default attachment should have correct column values', async () => {
            const worksheet = await new EmailHelper().getWorksheetInDefaultAttachment(emailInfo[3]);
            const columnValues = await new EmailHelper().getColumnValuesInAttachedFile(worksheet)
            expect(columnValues).toEqual([UKCustomItem1.ItemType, UKCustomItem1.ItemDescription, UKCustomItem1.Size, '5', null, null]);
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Electrical Company - sent quote request', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'SendQuoteTests', 'SendQuotesId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await browser.sleep(10000);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USElec);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USCustomItem1);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await browser.sleep(2500);
            await new QuotesHelper().sendQuoteRequestToForRows('TEST','trimbleautoqa@gmail.com', 1);
            emailInfo = await new EmailHelper().getEmailInfo(notifierClient);
            await browser.sleep(2500);
        })

        it('should have correct sender email address', async () => {
            expect(emailInfo[0]).toEqual(''+browser.params.regionLogin.username);
        })

        it('should have correct subject', async () => {
            expect(emailInfo[1]).toEqual('Quote Request from '+CompanySettingsResources.USElec);
        })

        it('should have correct email body', async () => {
            expect(emailInfo[2].includes('"Hello,I would like to request a quote for parts for an estimate I am working on. Please review the attached Excel document for the parts we would need for this job.Please contact me if you have any questions,"'));
        })

        it('default attachment should have correct columns', async () => {
            const worksheet = await new EmailHelper().getWorksheetInDefaultAttachment(emailInfo[3]);
            const columnsHeadings = await new EmailHelper().getColumnsInAttachedFile(worksheet)
            expect(columnsHeadings).toEqual(['Item Type','Item Description', 'Size', 'Qty', 'Price', 'Total']);
        })

        it('default attachment should have correct column values', async () => {
            const worksheet = await new EmailHelper().getWorksheetInDefaultAttachment(emailInfo[3]);
            const columnValues = await new EmailHelper().getColumnValuesInAttachedFile(worksheet)
            expect(columnValues).toEqual([USCustomItem1.ItemType, USCustomItem1.ItemDescription, USCustomItem1.Size, '5', null, null]);
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })

    describe('US Mechanical Company - sent quote request', () => {
        const testEstimate = new NameHandler().generateUniqueName(estimateUS, 'SendQuoteTests', 'SendQuotesId');
        beforeAll(async () => {
            await new NavigationHelper().DirectlyTo(PagesResources.Customers);
            await browser.sleep(10000);
            await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
            await new EstimatesHelper().createNewEstimate(testEstimate);
            await new DrawingsPage().ClickContinueWithoutDrawingsLink();
            await new CreateCustomItemHelper().createAndTakeoffCustomItem(USMechCustomItem1);
            await new NavigationHelper().DirectlyTo(PagesResources.Summary);
            await browser.sleep(2500);
            await new QuotesHelper().sendQuoteRequestToForRows('TEST','trimbleautoqa@gmail.com', 1);
            emailInfo = await new EmailHelper().getEmailInfo(notifierClient);
            await browser.sleep(2500);
        })

        it('should have correct sender email address', async () => {
            expect(emailInfo[0]).toEqual(''+browser.params.regionLogin.username);
        })

        it('should have correct subject', async () => {
            expect(emailInfo[1]).toEqual('Quote Request from '+CompanySettingsResources.USMech);
        })

        it('should have correct email body', async () => {
            expect(emailInfo[2].includes('"Hello,I would like to request a quote for parts for an estimate I am working on. Please review the attached Excel document for the parts we would need for this job.Please contact me if you have any questions,"'));
        })

        it('default attachment should have correct columns', async () => {
            const worksheet = await new EmailHelper().getWorksheetInDefaultAttachment(emailInfo[3]);
            const columnsHeadings = await new EmailHelper().getColumnsInAttachedFile(worksheet)
            expect(columnsHeadings).toEqual(['Item Type','Item Description', 'Size', 'Qty', 'Price', 'Total']);
        })

        it('default attachment should have correct column values', async () => {
            const worksheet = await new EmailHelper().getWorksheetInDefaultAttachment(emailInfo[3]);
            const columnValues = await new EmailHelper().getColumnValuesInAttachedFile(worksheet)
            expect(columnValues).toEqual([USMechCustomItem1.ItemType, USMechCustomItem1.ItemDescription, USMechCustomItem1.Size, '5', null, null]);
        })

        afterAll(async () => {
            await new EstimatesHelper().DeleteEstimate(testEstimate.estimateName);
        })
    })
}) 