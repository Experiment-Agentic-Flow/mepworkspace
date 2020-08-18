import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { browser } from 'protractor';

describe('Verify contacts overview page', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  beforeAll(async done => {
    await login();
    done();
  });
  it('Verify navigation to contacts details page', async () => {
    expect(await browser.get(browser.baseUrl + '/contacts/details'));
    expect(await contactsDetailsPage.isCreateNewContactTitleDisplayed());
  });
  it('Verify Details title in add contact screen', async () => {
    expect(await contactsDetailsPage.isDetailsTitleDisplayed());
    expect(await contactsDetailsPage.getDetailsTitleText()).toEqual('Details');
  });
  it('Verify labels in add contact screen', async () => {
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
  it('Verify Save button in add contact screen', async () => {
    expect(await contactsDetailsPage.isSaveButtonDisplayed());
    expect(await contactsDetailsPage.isSaveButtonDisabled());
    expect(await contactsDetailsPage.getSaveButtonText()).toEqual('Create');
  });
  it('Verify Cancel button in add contact screen', async () => {
    expect(await contactsDetailsPage.isCancelButtonDisplayed());
    expect(await contactsDetailsPage.isCancelButtonEnabled());
    expect(await contactsDetailsPage.getCancelButtonText()).toEqual('Cancel');
  });
  it('Verify Back To Contacts button in add contact screen', async () => {
    expect(await contactsDetailsPage.isBackToContactsButtonDisplayed());
    expect(await contactsDetailsPage.getBackToContactsButtonText()).toEqual('Back To Contacts');
  });

  it('Verify Cancel button message when something changed on contact details', async () => {
    contactsDetailsPage.formFirstName.sendKeys('Tamara');
    contactsDetailsPage.btCancel.click();
    expect(
      browser
        .switchTo()
        .alert()
        .getText()
    ).toEqual('Are you sure you want to discard the changes?');
    browser
      .switchTo()
      .alert()
      .dismiss();
  });

  it('Verify Back to Contacts button message when something changed on contact details', async () => {
    contactsDetailsPage.formFirstName.sendKeys('Tamara');
    contactsDetailsPage.btBackToContacts.click();
    expect(
      browser
        .switchTo()
        .alert()
        .getText()
    ).toEqual('Are you sure you want to discard the changes?');
    browser
      .switchTo()
      .alert()
      .dismiss();
  });
});
