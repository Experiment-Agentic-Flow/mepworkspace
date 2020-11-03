import { createNewContact, cancelCreateNewContact, createContactWithMandatoryField, deleteContact, backToContactsWhileAddingContact } from '../utils/create-edit-delete-contacts-helper.util';
import { ContactsPage } from '../pages/contactsPage';
import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToContactsPage } from '../../common/utils/navigation-helper.util';
import { contactsData } from ' ../../../apps/hcui-e2e/test-data/contacts-data/contacts-data';

describe('Add Contacts Tests', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  const contactsPage = new ContactsPage();
  const firstName = contactsData.addContactDetails.firstName;
  const lastName = contactsData.addContactDetails.lastName;
  const Email = contactsData.addContactDetails.Email;
  const companyName = contactsData.addContactDetails.companyName;
  const lastName1 = contactsData.addMandatoryFieldForContact.lastName;

  beforeAll(async (done) => {
    await login();
    await navigateToContactsPage();
    done();
  });

  it('Test01 verify Alert is opened clicking on cancel button', async () => {
    await cancelCreateNewContact(firstName, lastName, Email, companyName);
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getAlertText()).toContain('Are you sure you want to discard the changes?');
  });

  it('Test02 verify cancel button in discard changes confirmation popup', async () => {
    await contactsDetailsPage.cancelAlert();
    expect(await contactsDetailsPage.isCreateNewContactTitleDisplayed()).toBe(true);
  });

  it('Test03 verify discard button in discard changes confirmation popup', async () => {
    await contactsDetailsPage.clickCancelButton();
    await contactsDetailsPage.acceptAlert();
    expect(await contactsPage.isButtonCreateNewDisplayed()).toBe(true);
  });

  it('Test04 verify Alert is opened when we click Back To Contacts link', async () => {
    await backToContactsWhileAddingContact(lastName);
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getAlertText()).toContain('Are you sure you want to discard the changes?');
  });

  it('Test05 verify cancel button in discard changes confirmation popup clicking Back to Contacts', async () => {
    await contactsDetailsPage.cancelAlert();
    expect(await contactsDetailsPage.isCreateNewContactTitleDisplayed()).toBe(true);
  });

  it('Test06 verify discard button in discard changes confirmation popup clicing Back to Contacts', async () => {
    await contactsDetailsPage.clickBackToContactsButton();
    await contactsDetailsPage.acceptAlert();
    expect(await contactsPage.isButtonCreateNewDisplayed()).toBe(true);
  });

  it('Test07 verify creating new contact only with mandatory field (Last Name)', async () => {
    await createNewContact('', lastName1, '', '');
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsTableFirstItem()).toContain('01 LastName');
  });

  it('Test08 verify creating new contact with all fields filled in', async () => {
    await createNewContact(firstName, lastName, Email, companyName);
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsTableFirstItem()).toContain('01 FirstName LastName test@test.com Company');
  });

  afterAll(async (done) => {
    await deleteContact();
    expect(await contactsDetailsPage.getContactsTableFirstItem()).not.toContain('01 FirstName LastName test@test.com Company');
    await deleteContact();
    expect(await contactsDetailsPage.getContactsTableFirstItem()).not.toContain('01 LastName');
    done();
  });
});
