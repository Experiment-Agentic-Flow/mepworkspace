import { createNewContact,deleteContact } from '../utils/create-edit-delete-contacts-helper.util';
import { ContactsPage } from '../pages/contactsPage';
import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToContactsPage } from '../../common/utils/navigation-helper.util';
import { contactsData } from 'd:/HON-7SEP/mepworkspace/apps/hcui-e2e/test-data/contacts-data/contacts-data';

describe('Verify delete contact', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  const contactsPage = new ContactsPage();
  beforeAll(async done => {
    await login();
    await navigateToContactsPage();    
    done();
  });

  it('Add a contact to use it for Delete test', async () => {
    const firstName  = contactsData.addContactDetails.firstName;
    const lastName = contactsData.addContactDetails.lastName;
    const Email = contactsData.addContactDetails.Email;
    const companyName = contactsData.addContactDetails.companyName;
    await createNewContact(firstName, lastName,Email, companyName);
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsTableFirstItem()).toContain(
      '  01 FirstName LastName test@test.com Company'
    );
  });

  it('Verify the Delete button on Edit contact page', async () => {
    expect(await contactsDetailsPage.getContactsTableFirstItem());
    await contactsDetailsPage.clickFirstContact();
    expect(await contactsDetailsPage.isDeleteButtonDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getDeleteButtonText()).toEqual('Delete');
  });

  it('Verify Cancel when delete contact', async () => {
    await contactsDetailsPage.clickDeleteButton();
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await contactsDetailsPage.cancelAlert());
    expect(await contactsDetailsPage.isDeleteButtonDisplayed()).toBe(true);
    await contactsDetailsPage.clickCancelButton();
  });

  it('Verify Delete contact', async () => {
    await deleteContact();
    expect(await contactsDetailsPage.getContactsTableFirstItem()).not.toContain(
      '  01 FirstName LastName test@test.com Company'
    );
  });
});
