import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { ContactsPage } from '../pages/contactsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToContactsPage} from '../../common/utils/navigation-helper.util';

describe('Verify contacts details page', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  const contactsPage = new ContactsPage();
  beforeAll(async done => {
    await login();
    await navigateToContactsPage();
    await contactsPage.clickCreateNewButton(); 
    done(); 
  });
  it('Verify Create New Contact page title', async () => {
    expect(await contactsDetailsPage.isCreateNewContactTitleDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getCreateNewContactTitleText()).toEqual('Create New Contact');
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
  it('Verify Save button in add contact screen', async () => {
    expect(await contactsDetailsPage.isSaveButtonDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getCreateButtonText()).toEqual('Create');
    await contactsDetailsPage.enterValueInLastNameField('');
    expect(await contactsDetailsPage.isCreateButtonDisabled()).toEqual('true');
    await contactsDetailsPage.enterValueInLastNameField('__test__');
    expect(await contactsDetailsPage.isCreateButtonDisabled()).toBeFalsy();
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
