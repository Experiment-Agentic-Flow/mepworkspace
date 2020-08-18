import { ContactsPage } from "../pages/contactsPage"
import { login } from "../../authenticate/utils/login-helper.util";
import { browser } from "protractor";

describe('Verify contacts overview page', () => {
    const contactsPage = new ContactsPage();
    beforeAll(async done => {
        await login();
        done();
    });
    it('Verify navigation to contacts screen', async() => {
        expect(await browser.get(browser.baseUrl + '/contacts'));
        expect(await contactsPage.isContactsTitleDisplayed());
     });
    it('Verify Contacts title in contacts screen', async() => {
        expect(await contactsPage.getContactsTitleText()).toEqual('Contacts');
    });
    it('Verify create new contact button in contacts screen', async() => {
        expect(await contactsPage.isButtonCreateNewDisplayed());
        expect(await contactsPage.getButtonCreateNewText()).toEqual('Create New');
    });
    it('Verify contacts table is present', async() => {
        expect(await contactsPage.isTableContactsDisplayed());
    });
    it('Verify contacts list headers', async() => {
        expect(await contactsPage.isHeaderNameDisplayed());
        expect(await contactsPage.getHeaderNameText()).toEqual('Name');
        expect(await contactsPage.isHeaderEmailDisplayed());
        expect(await contactsPage.getHeaderEmailText()).toEqual('Email');
        expect(await contactsPage.isHeaderCompanyDisplayed());
        expect(await contactsPage.getHeaderCompanyText()).toEqual('Company');    
    });
});
