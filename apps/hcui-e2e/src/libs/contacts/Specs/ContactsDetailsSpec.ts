import { browser} from 'protractor'
import { CommonModules } from "../utils/commonModules"
import { ContactsDetailsPage } from "../pages/contactsDetailsPage"
import { login } from "../../authenticate/utils/login-helper.util";

const commonModules = new CommonModules();
const contactsDetailsPage = new ContactsDetailsPage();


describe('Verify contacts overview page', () => {
    it('Login in to Contract Management', async() => {
        await login();
    });
    it('Verify navigation to contacts details page', async() => {
        await browser.get(browser.baseUrl + '/contacts/details');
        await contactsDetailsPage.isCreateNewContactTitleDisplayed();
     });
    it('Verify Details title in add contact screen', async() => {
        await contactsDetailsPage.isDetailsTitleDisplayed();
        expect(await contactsDetailsPage.getDetailsTitleText()).toEqual('Details');
    });
    it('Verify labels in add contact screen', async() => {
        expect(await contactsDetailsPage.getLableFirstNameText()).toEqual('First Name');
        expect(await contactsDetailsPage.getLableLastNameText()).toEqual('Last Name *');
        expect(await contactsDetailsPage.getLableEmailText()).toEqual('Email');
        expect(await contactsDetailsPage.getLableCompanyText()).toEqual('Company');
    });
    it('Verify form fields in add contact screen', async () => {
        expect(await contactsDetailsPage.isFormFirstNameDisplayed());
        expect(await contactsDetailsPage.isFormLastNameDisplayed());
        expect(await contactsDetailsPage.isFormEmailDisplayed());
        expect(await contactsDetailsPage.isFormCompanyDisplayed());
    });
    it('Verify Save button in add contact screen', async() => {
        await contactsDetailsPage.isSaveButtonDisplayed();
        await contactsDetailsPage.isSaveButtonDisabled();
        expect(await contactsDetailsPage.getSaveButtonText()).toEqual('Create');    
    });
    it('Verify Cancel button in add contact screen', async() => {
        await contactsDetailsPage.isCancelButtonDisplayed();
        await contactsDetailsPage.isCancelButtonEnabled();
        expect(await contactsDetailsPage.getCancelButtonText()).toEqual('Cancel'); 
    });
    it('Verify Back To Contacts button in add contact screen', async() => {
        await contactsDetailsPage.isBackToContactsButtonDisplayed();
        expect(await contactsDetailsPage.getBackToContactsButtonText()).toEqual('Back To Contacts');
    });    
});
