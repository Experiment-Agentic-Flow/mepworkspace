import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { browser } from 'protractor';

describe('Verify contacts overview page', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  beforeAll(async done => {
    await login();
    await browser.get(browser.baseUrl + '/contacts/details');
    done();
  });
  it('Verify details page title', async () => {
    expect(await contactsDetailsPage.isCreateNewContactTitleDisplayed()).toBe(true);
    // expect(await contactsDetailsPage.getDetailsTitleText()).toEqual('Details');
  });
  it('Verify Details title in add contact screen', async () => {
    expect(await contactsDetailsPage.isDetailsTitleDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getDetailsTitleText()).toEqual('Details');
  });
  it('Verify labels in add contact screen', async () => {
    expect(await contactsDetailsPage.getLableFirstNameText()).toEqual('First Name');
    expect(await contactsDetailsPage.getLableLastNameText()).toEqual('Last Name *');
    expect(await contactsDetailsPage.getLableEmailText()).toEqual('Email');
    expect(await contactsDetailsPage.getLableCompanyText()).toEqual('Company');
  });
  it('Verify form fields in add contact screen', async () => {
    expect(await contactsDetailsPage.isFormFirstNameDisplayed()).toBe(true);
    expect(await contactsDetailsPage.isFormLastNameDisplayed()).toBe(true);
    expect(await contactsDetailsPage.isFormEmailDisplayed()).toBe(true);
    expect(await contactsDetailsPage.isFormCompanyDisplayed()).toBe(true);
  });
  it('Verify Save button in add contact screen and disabled for empty last name', async () => {
    contactsDetailsPage.formLastName.sendKeys('');
    expect(await contactsDetailsPage.isSaveButtonDisplayed()).toBe(true);
    expect(await contactsDetailsPage.isSaveButtonDisabled()).toBe(true);
    expect(await contactsDetailsPage.getSaveButtonText()).toEqual('Create');
  });
  it('Verify Save button in add contact screen and enable for not empty last name', async () => {
    contactsDetailsPage.formLastName.sendKeys('__test__');
    expect(await contactsDetailsPage.isSaveButtonDisplayed()).toBe(true);
    expect(await contactsDetailsPage.isSaveButtonEnabled()).toBe(true);
    expect(await contactsDetailsPage.getSaveButtonText()).toEqual('Create');
  });
  it('Verify Cancel button in add contact screen', async () => {
    expect(await contactsDetailsPage.isCancelButtonDisplayed()).toBe(true);
    expect(await contactsDetailsPage.isCancelButtonEnabled()).toBe(true);
    expect(await contactsDetailsPage.getCancelButtonText()).toEqual('Cancel');
  });
  it('Verify Back To Contacts button in add contact screen', async () => {
    expect(await contactsDetailsPage.isBackToContactsButtonDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getBackToContactsButtonText()).toEqual('Back To Contacts');
  });
});
