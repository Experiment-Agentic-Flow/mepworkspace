import { browser, ElementFinder, element, by, protractor } from 'protractor'
import { LoginPage } from "../pageObjects/loginpage"
import { HomePage } from "../pageObjects/homepage"
import { SignoutPage } from "../pageObjects/signoutPage"
import { CommonModules } from "../pageModules/commonModules"
import { ContactsPage } from "../pageObjects/contactsPage"
import { ContactsData } from "../testData/contactsData.json"
import { async } from '@angular/core/testing'
import { login } from "../../authenticate/utils/login-helper.util";
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util'

const loginPage = new LoginPage();
const signoutPage = new SignoutPage();
const homePage = new HomePage();
const commonModules = new CommonModules();
const contactsPage = new ContactsPage();
const contactsData = ContactsData;
const params = browser.params;

describe('Verify add contacts screen UI and functionality', () => {
    fit('Login in to Contract Management', async() => {
        await login();
    //    commonModules.waitForElement(homePage.icSettings);
    //    expect(homePage.icSettings.isDisplayed()).toBeTruthy();
    return await this.element(homePage.optCreateEstimate.getText()).toEqual('Create Estimate');
    //    commonModules.waitForElement(homePage.optCreateEstimate);
    //    expect(homePage.optCreateEstimate.getText()).toEqual('Create Estimate');
    });
    it('Verify navigation to contacts screen', async() => {
    //    expect(homePage.tosTitle.isDisplayed()).toBeTruthy();
        homePage.clickAccept();
        browser.sleep(2000);
        expect(homePage.icSettings.isDisplayed()).toBeTruthy();
       // await browser.get(browser.baseUrl + '/estimates');
       // browser.get('http://localhost:4200/estimates');
        commonModules.waitForElement(homePage.optCreateEstimate);
       // browser.get('http://localhost:4200/contacts');
       await browser.get(browser.baseUrl + '/contacts');
        expect(contactsPage.waitForTitleEnglish.isDisplayed()).toBeTruthy();
     });
    it('Verify create new contact button in contacts screen', () => {
        expect(contactsPage.btCreateNew.isDisplayed()).toBeTruthy();
    });
    fit('Verify navigation to create new contact screen', async() => {
    //    contactsPage.clickCreateNew();
    await browser.get(browser.baseUrl + '/contacts/details');
        expect(contactsPage.lsHeaderCreateNew.isDisplayed()).toBeTruthy();
    });
    fit('Verify the title in add contact screen', async() => {
    await expect(contactsPage.lsHeaderCreateNew.getText()).toEqual('Create New Contact');
    });
    fit('Verify wireframes in add contact screen', async() => {
    await expect(contactsPage.wfDetails.isDisplayed()).toBeTruthy();
    });
    fit('Verify labels in add contact screen', async() => {
    await expect(contactsPage.lbFirstName.getText()).toContain(contactsData.generalWireframeLabels.english.fname);
    await expect(contactsPage.lbLastName.getText()).toContain(contactsData.generalWireframeLabels.english.lname);
    await expect(contactsPage.lbEmail.getText()).toContain(contactsData.generalWireframeLabels.english.email);
    await expect(contactsPage.lbCompany.getText()).toContain(contactsData.generalWireframeLabels.english.cmpname);
    });
    fit('Verify form fields in add contact screen', async () => {
        expect(contactsPage.formFirstName.isDisplayed()).toBeTruthy();
        expect(contactsPage.formLastName.isDisplayed()).toBeTruthy();
        expect(contactsPage.formEmail.isDisplayed()).toBeTruthy();
        expect(contactsPage.formCompany.isDisplayed()).toBeTruthy();
    });
    fit('Verify Save button in add contact screen', async() => {
        expect(contactsPage.btSave.isDisplayed()).toBeTruthy();
        expect(contactsPage.btSave.isEnabled()).toBeFalsy();
        expect(contactsPage.btSave.getText()).toContain(contactsData.labelText.english.save);
    });
    fit('Verify Cancel button in add contact screen', async() => {
        expect(contactsPage.btCancel.isDisplayed()).toBeTruthy();
        expect(contactsPage.btCancel.isEnabled()).toBeTruthy();
        expect(contactsPage.btCancel.getText()).toContain(contactsData.labelText.english.cancel);
        contactsPage.clickCancel();
    await expect(contactsPage.waitForTitleEnglish.isDisplayed()).toBeTruthy();
    });
    fit('Verify Cancel button message - Popup message in add contact screen', async() => {
        contactsPage.clickCreateNew()
        expect(contactsPage.formFirstName.sendKeys('aaa'));
        contactsPage.clickCancel();
        commonModules.waitForAlert();
        const alert = browser.switchTo().alert();
        alert.getText().then(function (txt) {
            expect(txt).toContain(contactsData.alertCancelChanges);
            alert.accept();
        expect(contactsPage.waitForTitleEnglish.isDisplayed()).toBeTruthy();
        });
    });
    it('Verify mandatory field - lastname in add contacts screen', () => {
        contactsPage.clickCreateNew();
        expect(contactsPage.formFirstName.sendKeys('aaa'));
        expect(contactsPage.btSave.isEnabled()).toBeFalsy();
        expect(contactsPage.formLastName.sendKeys('aaa'));
        expect(contactsPage.btSave.isEnabled()).toBeTruthy();
    //    contactsPage.clickSave();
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
