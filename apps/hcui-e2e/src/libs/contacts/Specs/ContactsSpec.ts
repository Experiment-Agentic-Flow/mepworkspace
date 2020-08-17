import { browser, ElementFinder, element, by, protractor, ExpectedConditions } from 'apps/hcui-e2e/src/libs/contacts/specs/node_modules/protractor'
import { CommonModules } from "../utils/commonModules"
import { ContactsPage } from "../pages/contactsPage"
import {enableProdMode} from 'apps/hcui-e2e/src/libs/contacts/specs/node_modules/@angular/core';
import { login } from "../../authenticate/utils/login-helper.util";
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util'
import { async } from 'apps/hcui-e2e/src/libs/contacts/specs/node_modules/rxjs/internal/scheduler/async'

const commonModules = new CommonModules();
const contactsPage = new ContactsPage();
const params = browser.params;


describe('Verify contacts overview page', () => {
    fit('Login in to Contract Management', async() => {
        await login();
    });
    fit('Verify navigation to contacts screen', async() => {
        await browser.get(browser.baseUrl + '/contacts');
        await contactsPage.isContactsTitleDisplayed();
     });
    it('Verify Contacts title in contacts screen', async() => {
        expect(await contactsPage.getContactsTitleText()).toEqual('Contacts');
    });
    it('Verify Create new contact button in contacts screen', async() => {
        await contactsPage.isButtonCreateNewDisplayed();
        expect(await contactsPage.getButtonCreateNewText()).toEqual('Create New');
    });
    it('Verify navigation to create new contact screen', async() => {
        contactsPage.clickCreateNew();
        await contactsPage.isCreateNewContactTitleDisplayed();
    //    expect(await contactsPage.getCreateNewContactTitleText()).toEqual('Create New Contact');
    });
    it('Verify Details title in add contact screen', async() => {
        await contactsPage.isDetailsTitleDisplayed();
        expect(await contactsPage.getDetailsTitleText()).toEqual('Details');
    });
    it('Verify labels in add contact screen', async() => {
        expect(await contactsPage.getLableFirstNameText()).toEqual('First Name');
        expect(await contactsPage.getLableLastNameText()).toEqual('Last Name *');
        expect(await contactsPage.getLableEmailText()).toEqual('Email');
        expect(await contactsPage.getLableCompanyText()).toEqual('Company');
    });
    fit('Verify form fields in add contact screen', async () => {
        await contactsPage.isFormFirstNameDisplayed();
        await contactsPage.isFormLastNameDisplayed();
        await contactsPage.isFormEmailDisplayed();
        await contactsPage.isFormCompanyDisplayed();
    });
    it('Verify Save button in add contact screen', async() => {
        await contactsPage.isSaveButtonDisplayed();
        await contactsPage.isSaveButtonDisabled();
        expect(await contactsPage.getSaveButtonText()).toEqual('Create');    
    });
    it('Verify Cancel button in add contact screen', async() => {
        await contactsPage.isCancelButtonDisplayed();
        await contactsPage.isCancelButtonEnabled();
        expect(await contactsPage.getCancelButtonText()).toEqual('Cancel'); 
    });
    fit('Verify Back To Contacts button in add contact screen', async() => {
        await contactsPage.isBackToContactsButtonDisplayed();
        expect(await contactsPage.getBackToContactsButtonText()).toEqual('Back To Contacts');
    });
    fit('Verify Back To Contacts button message - Popup message in add contact screen', async() => {
        contactsPage.clickCreateNew();
        await contactsPage.isFormFirstNameDisplayed();
        expect(await contactsPage.formFirstName.click());
        expect(await contactsPage.formFirstName.sendKeys('aaa'));
        contactsPage.clickBackToContacts();
        expect(commonModules.waitForAlert());
        const alert = browser.switchTo().alert();
        alert.getText().then(function (txt) {
            expect(txt).toContain("Are you sure?");
            alert.accept();
        });
    //    browser.wait(ExpectedConditions.alertIsPresent(),10000);
    //    let alert = browser.switchTo().alert();
    //    (await alert).accept();
    });    
});
