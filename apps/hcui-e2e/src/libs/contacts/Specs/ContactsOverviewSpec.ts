import { browser, ElementFinder, element, by, protractor } from 'apps/hcui-e2e/src/libs/contacts/specs/node_modules/protractor'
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
    it('Login in to Contract Management', async() => {
        await login();
    });
    it('Verify navigation to contacts screen', async() => {
        await browser.get(browser.baseUrl + '/contacts');
        await contactsPage.isContactsTitleDisplayed();
     });
    it('Verify Contacts title in contacts screen', async() => {
        expect(await contactsPage.getContactsTitleText()).toEqual('Contacts');
    });
    it('Verify create new contact button in contacts screen', async() => {
        await contactsPage.isButtonCreateNewDisplayed();
        expect(await contactsPage.getButtonCreateNewText()).toEqual('Create New');
    });
    it('Verify contacts table is present', async() => {
        await contactsPage.isTableContactsDisplayed();
    });
    it('Verify contacts list headers', async() => {
        await contactsPage.isHeaderNameDisplayed();
        expect(await contactsPage.getHeaderNameText()).toEqual('Name');
        await contactsPage.isHeaderEmailDisplayed();
        expect(await contactsPage.getHeaderEmailText()).toEqual('Email');
        await contactsPage.isHeaderCompanyDisplayed();
        expect(await contactsPage.getHeaderCompanyText()).toEqual('Company');    
    });
});
