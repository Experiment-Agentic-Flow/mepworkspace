import { createNewContact, cancelCreateNewContact, deleteContact, backToContactsWhileAddingContact } from '../utils/create-edit-delete-contacts-helper.util';
import { ContactsPage } from '../pages/contactsPage';
import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToContactsPage } from '../../common/utils/navigation-helper.util';
import { contactsData } from ' ../../../apps/hcui-e2e/test-data/contacts-data/contacts-data';

describe('Add Contacts Tests', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  const contactsPage = new ContactsPage();
  const firstName = contactsData.addContactDetails.firstName;
  const contactName = contactsData.addContactDetails.contactName;
  const Email = contactsData.addContactDetails.Email;
  const telephoneNumber = contactsData.addContactDetails.telephoneNumber;
  const companyName = contactsData.addContactDetails.companyName;
  const addrLine1 = contactsData.addContactDetails.addrLine1;
  const addrLine2 = contactsData.addContactDetails.addrLine2;
  const city = contactsData.addContactDetails.cityName;
  const state = contactsData.addContactDetails.stateName;
  const postalCode = contactsData.addContactDetails.postalCode;
  const country = contactsData.addContactDetails.country;


  beforeAll(async (done) => {
    await login();
    await navigateToContactsPage();
    done();
  });

  it('Test01 verify Alert is opened clicking on cancel button', async () => {
    await cancelCreateNewContact(firstName, contactName, Email, companyName);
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
    await backToContactsWhileAddingContact(contactName);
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

  fit('Test07 verify creating new contact only with mandatory field (Last Name)', async () => {
    await createNewContact('', contactName, '', '', '', '', '', '', '', '', '');
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsFromTable(0)).toContain('01 LastName');  
  });


  fit('Test08 verify creating new contact with all fields filled in', async () => {
    await createNewContact(firstName, contactName, Email, telephoneNumber, companyName, addrLine1, addrLine2, city, state, postalCode, country);
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsFromTable(0)).toContain('01 FirstName 01 LastName test@test.com Company');
  });


  afterAll(async (done) => {
    await deleteContact(firstName +' ' + contactName);  
    await deleteContact(contactName); 
    done();
  });
});
