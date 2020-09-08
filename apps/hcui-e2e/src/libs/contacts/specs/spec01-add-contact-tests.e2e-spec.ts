import { createNewContact, deleteContact } from '../utils/create-edit-delete-contacts-helper.util';
import { ContactsPage } from '../pages/contactsPage';
import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToContactsPage } from '../../common/utils/navigation-helper.util';
import { contactsData } from 'd:/HON-7SEP/mepworkspace/apps/hcui-e2e/test-data/contacts-data/contacts-data';

describe('Verify create new contact and cancel creating contact', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  const contactsPage = new ContactsPage();
  beforeAll(async done => {
    await login();
    await navigateToContactsPage();
    await contactsPage.clickCreateNewButton();
    done();
  });

  it('Verify Cancel button in add contact', async () => {
    await contactsDetailsPage.enterValueInFirstNameField(contactsData.addContactDetails.firstName);
    await contactsDetailsPage.enterValueInLastNameField(contactsData.addContactDetails.lastName);
    await contactsDetailsPage.enterValueInEmailField(contactsData.addContactDetails.Email);
    await contactsDetailsPage.enterValueInCompanyField(contactsData.addContactDetails.companyName);
    await contactsDetailsPage.clickCancelButton();
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await contactsDetailsPage.acceptAlert());
    expect(await contactsPage.isTableContactsDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getContactsTableFirstItem()).not.toContain(
      '  01 FirstName LastName test@test.com Company'
    );
  });

 it('Verify Save button in add contact', async () => {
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
     await deleteContact()
     expect(await contactsDetailsPage.getContactsTableFirstItem()).not.toContain(
       '  01 FirstName LastName test@test.com Company'
     );
     done();
   });
});
