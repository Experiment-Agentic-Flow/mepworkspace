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
    fit('Login in to Contract Management', async() => {
        await login();
    //    commonModules.waitForElement(homePage.icSettings);
    //    expect(homePage.icSettings.isDisplayed()).toBeTruthy();
        commonModules.waitForElement(homePage.optCreateEstimate);
    });
    fit('Verify navigation to contacts screen', async() => {
        expect(homePage.optCreateEstimate.getText()).toEqual('aaaaaaCreate New');
    //    homePage.clickAccept();
    //    browser.sleep(2000);
    //    expect(homePage.icSettings.isDisplayed()).toBeTruthy();
    //    browser.get('http://localhost:4200/estimates');
    //    commonModules.waitForElement(homePage.optCreateEstimate);
    //   browser.get('http://localhost:4200/contacts');
    //    expect(contactsPage.waitForTitleEnglish.isDisplayed()).toBeTruthy();
    await browser.get(browser.baseUrl + '/contacts');
    expect(contactsPage.waitForTitleEnglish.isDisplayed()).toBeTruthy();
     });
    it('Verify Contacts title in contacts screen', () => {
        expect(contactsPage.waitForTitleEnglish.getText()).toEqual("Contacts");
    });
    it('Verify create new contact button in contacts screen', () => {
        expect(contactsPage.btCreateNew.isDisplayed()).toBeTruthy();
        expect(contactsPage.btCreateNew.getText()).toEqual("Create New");
    });
    it('Verify contacts table is present', () => {
         expect(contactsPage.tbContacts.isDisplayed()).toBeTruthy();
     });
    it('Verify contacts list headers', () => {
        expect(contactsPage.lsHeaderName.isDisplayed()).toBeTruthy();
        expect(contactsPage.lsHeaderName.getText()).toContain(contactsData.contactsHeader.english.name);
        expect(contactsPage.lsHeaderEmail.isDisplayed()).toBeTruthy();
        expect(contactsPage.lsHeaderEmail.getText()).toContain(contactsData.contactsHeader.english.email);
        expect(contactsPage.lsHeaderCompany.isDisplayed()).toBeTruthy();
        expect(contactsPage.lsHeaderCompany.getText()).toContain(contactsData.contactsHeader.english.cmpname);
    });
    it('Verify contacts table has data', () => {
        expect(contactsPage.tbContactsItems.count()).not.toBe(0);
    });
    it('Logout the application', () => {
        homePage.clickSettings();
        homePage.clickLogout();
        commonModules.waitForElement(signoutPage.txtConfirmationMessage);
        browser.sleep(3000);
        signoutPage.btnSignout.click();
        expect(loginPage.txtUserName.isDisplayed()).toBeTruthy();
    });
});
