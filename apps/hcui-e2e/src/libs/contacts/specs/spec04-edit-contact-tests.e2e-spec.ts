import { createNewContact, editContact, cancelEditContact, deleteContact } from '../utils/create-edit-delete-contacts-helper.util';
import { ContactsPage } from '../pages/contactsPage';
import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToContactsPage } from '../../common/utils/navigation-helper.util';
import { contactsData } from ' ../../../apps/hcui-e2e/test-data/contacts-data/contacts-data';

describe('Edit Contacts Test', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  const contactsPage = new ContactsPage();
  const firstName = contactsData.editContactDetails.firstName;
  const contactName = contactsData.editContactDetails.contactName;
  const Email = contactsData.editContactDetails.Email;
  const telephoneNumber = contactsData.editContactDetails.telephoneNumber;
  const companyName = contactsData.editContactDetails.companyName;
  const addrLine1 = contactsData.editContactDetails.addrLine1;
  const addrLine2 = contactsData.editContactDetails.addrLine2;
  const city = contactsData.editContactDetails.cityName;
  const state = contactsData.editContactDetails.stateName;
  const postalCode = contactsData.editContactDetails.postalCode;
  const country = contactsData.editContactDetails.country;

  beforeAll(async done => {
    await login();
    await navigateToContactsPage();
    await createNewContact(contactsData.addContactDetails.firstName,contactsData.addContactDetails.contactName,contactsData.addContactDetails.Email,contactsData.addContactDetails.telephoneNumber,contactsData.addContactDetails.companyName, contactsData.addContactDetails.addrLine1, contactsData.addContactDetails.addrLine2, contactsData.addContactDetails.cityName, contactsData.addContactDetails.stateName, contactsData.addContactDetails.postalCode, contactsData.addContactDetails.country);
    done();
  });

  fit('Test01 verify the first contact from the list', async () => {
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsFromTable(0)).toContain('01 FirstName 01 LastName test@test.com Company');
  });

  fit('Test02 ensure that clicking on one contact leads to Edit contact page', async () => {
    await contactsDetailsPage.clickFirstContact();
    expect(await contactsDetailsPage.isSliderPanelDisplayed()).toBe(true);
    expect(await contactsDetailsPage.isCancelButtonDisplayed()).toBe(true);
    expect(await contactsDetailsPage.isEditContactTitleDisplayed()).toBe(true);  
    expect(await contactsDetailsPage.getEditContactTitleText()).toEqual('Edit Contact');
    await contactsDetailsPage.clickCancelButton();     
  });

  it('Test03 ensure the Alert is opened when press Cancel button when edit a contact', async () => {
    await cancelEditContact(firstName, contactName, Email, telephoneNumber, companyName);
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getAlertText()).toContain('Are you sure you want to discard the changes?');
  });

  it('Test04 verify Cancel button when edit contact - dismiss alert', async () => {
    await contactsDetailsPage.cancelAlert();
    expect(await contactsDetailsPage.isEditContactTitleDisplayed());
  });

  it('Test05 verify Cancel button when edit contact - accept alert', async () => {
    await contactsDetailsPage.clickCancelButton();
    await contactsDetailsPage.acceptAlert();
    expect(await contactsPage.isTableContactsDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getContactsFromTable(0)).toContain('01 FirstName 01 LastName test@test.com Company');
  });

  fit('Test06 verify Edit of Mandatory field of the contact', async () => {
    await editContact('', contactName, '', '', '', '', '', '', '', '', '');
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsFromTable(0)).toContain('01 FirstName 01 EditedLastName test@test.com Company');
  });

  fit('Test07 verify Edit for all fields of the contact', async () => {
    await editContact(firstName, contactName, Email, telephoneNumber, companyName, addrLine1, addrLine2, city, state, postalCode, country);
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsFromTable(0)).toContain(
      '  01 EditedFirstName 01 EditedLastName EditedTest@test.com EditedCompany'
    );
  });

  afterAll(async done => {
    await deleteContact(firstName +' ' + contactName);
    done();
  });
});
