import { createNewContact, editContact, deleteContact } from '../utils/create-edit-delete-contacts-helper.util';
import { ContactsPage } from '../pages/contactsPage';
import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToContactsPage } from '../../common/utils/navigation-helper.util';
import { contactsData } from 'd:/HON-7SEP/mepworkspace/apps/hcui-e2e/test-data/contacts-data/contacts-data';

describe('Verify edit contact', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  const contactsPage = new ContactsPage();
  beforeAll(async done => {
    await login();
    await navigateToContactsPage();
    done();
  });

  it('Add a contact to use it for Edit', async () => {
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

  it('Verify click on one contact leads to Edit contact page', async () => {
    await contactsDetailsPage.clickFirstContact();
    expect(await contactsDetailsPage.isEditContactTitleDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getEditContactTitleText()).toEqual('Edit Contact');
  });

  it('Verify Cancel button when edit contact - dismiss alert', async () => {
    await contactsDetailsPage.emptyAllForms();
    await contactsDetailsPage.enterValueInFirstNameField(contactsData.editContactDetails.firstName);
    await contactsDetailsPage.enterValueInLastNameField(contactsData.addContactDetails.lastName);
    await contactsDetailsPage.enterValueInEmailField(contactsData.addContactDetails.Email);
    await contactsDetailsPage.enterValueInCompanyField(contactsData.addContactDetails.companyName);
    await contactsDetailsPage.clickCancelButton();
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await contactsDetailsPage.cancelAlert());
    expect(await contactsDetailsPage.isEditContactTitleDisplayed());
  });

  it('Verify Cancel button when edit contact - accept alert', async () => {
    await contactsDetailsPage.clickCancelButton();
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await contactsDetailsPage.acceptAlert());
    expect(await contactsPage.isTableContactsDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getContactsTableFirstItem()).toContain(
      '  01 FirstName LastName test@test.com Company'
    );
    expect(await contactsDetailsPage.getContactsTableItems()).not.toContain(
      '  01 EditedFirstName EditedLastName EditedTest@test.com EditedCompany'
    );
  });

  it('Verify Edit contact', async () => {
    const firstName  = contactsData.editContactDetails.firstName;
    const lastName = contactsData.editContactDetails.lastName;
    const Email = contactsData.editContactDetails.Email;
    const companyName = contactsData.editContactDetails.companyName;
    await editContact(firstName, lastName,Email, companyName);
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsTableFirstItem()).toContain(
      '  01 EditedFirstName EditedLastName EditedTest@test.com EditedCompany'
    );
  });

  afterAll(async done => {
    await deleteContact()
    expect(await contactsDetailsPage.getContactsTableFirstItem()).not.toContain(
      '  01 EditedFirstName EditedLastName EditedTest@test.com EditedCompany'
    );
    done();
  });
});
