import { createNewContact, cancelCreateNewContact, createContactWithMandatoryField, deleteContact, backToContactsWhileAddingContact } from '../utils/create-edit-delete-contacts-helper.util';
import { ContactsPage } from '../pages/contactsPage';
import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToContactsPage } from '../../common/utils/navigation-helper.util';
import { contactsData } from ' ../../../apps/hcui-e2e/test-data/contacts-data/contacts-data';

describe('Verify create new contact and cancel creating contact', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  const contactsPage = new ContactsPage();
  beforeAll(async done => {
    await login();
    await navigateToContactsPage();
    done();
  });

  it('Test01 ensure Alert is opened when Cancel adding contact', async () => {
    const firstName = contactsData.addContactDetails.firstName;
    const lastName = contactsData.addContactDetails.lastName;
    const Email = contactsData.addContactDetails.Email;
    const companyName = contactsData.addContactDetails.companyName;
    await cancelCreateNewContact(firstName, lastName, Email, companyName);
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getAlertText()).toEqual('Are you sure you want to discard the changes?');
  });

  it('Test02 verify decline canceling the add contact action', async () => {
    await contactsDetailsPage.cancelAlert();
    expect(await contactsDetailsPage.isCreateNewContactTitleDisplayed()).toBe(true);
  });

  it('Test03 verify accept canceling the add contact action', async () => {
    await contactsDetailsPage.clickCancelButton();
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    await contactsDetailsPage.acceptAlert();
    expect(await contactsPage.isButtonCreateNewDisplayed()).toBe(true);
  });

  it('Test04 ensure Alert is opened when click "Back To Contacts" while adding contact', async () => {
    const firstName = contactsData.addContactDetails.firstName;
    await backToContactsWhileAddingContact(firstName);
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getAlertText()).toEqual('Are you sure you want to discard the changes?');
  });

  it('Test05 verify decline Back To Contacts action', async () => {
    await contactsDetailsPage.cancelAlert();
    expect(await contactsDetailsPage.isCreateNewContactTitleDisplayed()).toBe(true);
  });

  it('Test06 verify accept Back To Contacts action', async () => {
    await contactsDetailsPage.clickBackToContactsButton();
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    await contactsDetailsPage.acceptAlert();
    expect(await contactsPage.isButtonCreateNewDisplayed()).toBe(true);
  });

  it('Test07 verify creating new contact only with mandatory field (Last Name)', async () => {
    const lastName = contactsData.addMandatoryFieldForContact.lastName;
    await createContactWithMandatoryField(lastName);
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsTableFirstItem()).toContain('     01 LastName    ');
  });

  it('Test08 verify creating new contact with all fields filled in', async () => {
    const firstName = contactsData.addContactDetails.firstName;
    const lastName = contactsData.addContactDetails.lastName;
    const Email = contactsData.addContactDetails.Email;
    const companyName = contactsData.addContactDetails.companyName;
    await createNewContact(firstName, lastName, Email, companyName);
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsTableFirstItem()).toContain(
      '  01 FirstName LastName test@test.com Company'
    );
  });

  afterAll(async done => {
    await deleteContact();
    expect(await contactsDetailsPage.getContactsTableFirstItem()).not.toContain(
      '  01 FirstName LastName test@test.com Company'
    );
    done();
  });
});
