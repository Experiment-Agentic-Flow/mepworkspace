import { browser, ElementFinder, element, by, protractor } from 'protractor'
import { LoginPage } from "../pageObjects/loginpage"
import { HomePage } from "../pageObjects/homepage"
import { SignoutPage } from "../pageObjects/signoutPage"
import { CommonModules } from "../pageModules/commonModules"
import { ContactsPage } from "../pageObjects/contactsPage"
import { ContactsData } from "../testData/contactsData.json"
import {enableProdMode} from '@angular/core';
import { login } from "../../authenticate/utils/login-helper.util";
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util'
import { async } from 'rxjs/internal/scheduler/async'

const loginPage = new LoginPage();
const signoutPage = new SignoutPage();
const homePage = new HomePage();
const commonModules = new CommonModules();
const contactsPage = new ContactsPage();
const contactsData = ContactsData;
const params = browser.params;


describe('Verify contacts overview page', () => {
    it('Login in to Contract Management', async() => {
        await login();
    });
    it('Verify navigation to contacts screen', async() => {
        await browser.get(browser.baseUrl + '/contacts');
        await expect(contactsPage.waitForTitleEnglish.isDisplayed()).toBeTruthy();
     });
    it('Verify Contacts title in contacts screen', async() => {
        await expect(contactsPage.waitForTitleEnglish.getText()).toEqual("Contacts");
    });
    it('Verify create new contact button in contacts screen', async() => {
        await expect(contactsPage.btCreateNew.isDisplayed()).toBeTruthy();
        await expect(contactsPage.btCreateNew.getText()).toEqual("Create New");
    });
    it('Verify contacts table is present', async() => {
        await expect(contactsPage.tbContacts.isDisplayed()).toBeTruthy();
     });
    it('Verify contacts list headers', async() => {
        await expect(contactsPage.lsHeaderName.isDisplayed()).toBeTruthy();
        await expect(contactsPage.lsHeaderName.getText()).toContain(contactsData.contactsHeader.english.name);
        await expect(contactsPage.lsHeaderEmail.isDisplayed()).toBeTruthy();
        await expect(contactsPage.lsHeaderEmail.getText()).toContain(contactsData.contactsHeader.english.email);
        await expect(contactsPage.lsHeaderCompany.isDisplayed()).toBeTruthy();
        await expect(contactsPage.lsHeaderCompany.getText()).toContain(contactsData.contactsHeader.english.cmpname);
    });
    it('Verify contacts table has data', async() => {
        await expect(contactsPage.tbContactsItems.count()).not.toBe(0);
    });
});
