import { createNewContact } from '../utils/create-edit-delete-contacts-helper.util';
import { ContactsPage } from '../pages/contactsPage';
import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToContactsPage } from '../../common/utils/navigation-helper.util';
import { contactsData } from ' ../../../apps/hcui-e2e/test-data/contacts-data/contacts-data';

describe('Delete Contacts Tests', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  const contactsPage = new ContactsPage();
  beforeAll(async done => {
    await login();
    await navigateToContactsPage();    
    await createNewContact(contactsData.addContactDetails.firstName,contactsData.addContactDetails.contactName,contactsData.addContactDetails.Email,contactsData.addContactDetails.companyName);
    done();
  });

  it('Test01 verify the first contact from the list to use it for Delete test', async () => {
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsFromTable(0)).toContain('01 FirstName 01 LastName test@test.com Company');
  });

  it('Test02 Verify the Delete button is present', async () => {
    await contactsDetailsPage.clickFirstContact();
    expect(await contactsDetailsPage.isDeleteButtonDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getDeleteButtonText()).toEqual('Delete');
  });

  it('Test03 verify alert clicking on delete', async () => {
    await contactsDetailsPage.clickDeleteButton();
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getAlertText()).toContain('Are you sure you want to delete this contact?');
  });

  it('Test04 verify clicking cancel on confirmation opoup', async () => {
    await contactsDetailsPage.cancelAlert();
    expect(await contactsDetailsPage.isDeleteButtonDisplayed()).toBe(true);  
  });

  it('Test05 verify clicking on delete on confirmation popup', async () => {
    await contactsDetailsPage.clickDeleteButton();
    await contactsDetailsPage.acceptAlert();
     expect(await contactsDetailsPage.getContactsFromTable(0)).not.toContain('01 FirstName 01 LastName test@test.com Company');
   });

});
