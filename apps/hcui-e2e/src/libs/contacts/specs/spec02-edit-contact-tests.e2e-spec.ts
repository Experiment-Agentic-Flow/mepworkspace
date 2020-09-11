import { createNewContact, editContact, editMandatoryFieldForContact, cancelEditContact, deleteContact } from '../utils/create-edit-delete-contacts-helper.util';
import { ContactsPage } from '../pages/contactsPage';
import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToContactsPage } from '../../common/utils/navigation-helper.util';
import { contactsData } from ' ../../../apps/hcui-e2e/test-data/contacts-data/contacts-data';

describe('Verify edit contact', () => {
  const contactsDetailsPage = new ContactsDetailsPage();
  const contactsPage = new ContactsPage();
  beforeAll(async done => {
    await login();
    await navigateToContactsPage();
    await createNewContact(
      contactsData.addContactDetails.firstName,
      contactsData.addContactDetails.lastName,
      contactsData.addContactDetails.Email,
      contactsData.addContactDetails.companyName
    );
    done();
  });

  it('Test01 verify the first contact from the list', async () => {
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsTableFirstItem()).toContain(
      '  01 FirstName LastName test@test.com Company'
    );
  });

  it('Test02 ensure that clicking on one contact leads to Edit contact page', async () => {
    await contactsDetailsPage.clickFirstContact();
    expect(await contactsDetailsPage.isEditContactTitleDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getEditContactTitleText()).toEqual('Edit Contact');
  });

  it('Test03 ensure the Alert is opened when press Cancel button when edit a contact', async () => {
    const firstName = contactsData.editContactDetails.firstName;
    const lastName = contactsData.editContactDetails.lastName;
    const Email = contactsData.editContactDetails.Email;
    const companyName = contactsData.editContactDetails.companyName;
    await cancelEditContact(firstName, lastName, Email, companyName);
    expect(await contactsDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getAlertText()).toEqual('Are you sure you want to discard the changes?');
  });

  it('Tes04 verify Cancel button when edit contact - dismiss alert', async () => {
    await contactsDetailsPage.cancelAlert();
    expect(await contactsDetailsPage.isEditContactTitleDisplayed());
  });

  it('Test05 verify Cancel button when edit contact - accept alert', async () => {
    await contactsDetailsPage.clickCancelButton();
    await contactsDetailsPage.acceptAlert();
    expect(await contactsPage.isTableContactsDisplayed()).toBe(true);
    expect(await contactsDetailsPage.getContactsTableFirstItem()).toContain(
      '  01 FirstName LastName test@test.com Company'
    );
  });

  it('Test06 verify Edit of Mandatory field of the contact', async () => {
    const lastName = contactsData.editContactDetails.lastName;
    await editMandatoryFieldForContact(lastName);
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsTableFirstItem()).toContain(
      '  01 FirstName EditedLastName test@test.com Company'
    );
  });

  it('Test07 verify Edit for all fields of the contact', async () => {
    const firstName = contactsData.editContactDetails.firstName;
    const lastName = contactsData.editContactDetails.lastName;
    const Email = contactsData.editContactDetails.Email;
    const companyName = contactsData.editContactDetails.companyName;
    await editContact(firstName, lastName, Email, companyName);
    expect(await contactsPage.isTableContactsDisplayed());
    expect(await contactsDetailsPage.getContactsTableFirstItem()).toContain(
      '  01 EditedFirstName EditedLastName EditedTest@test.com EditedCompany'
    );
  });

  afterAll(async done => {
    await deleteContact();
    expect(await contactsDetailsPage.getContactsTableFirstItem()).not.toContain(
      '  01 EditedFirstName EditedLastName EditedTest@test.com EditedCompany'
    );
    done();
  });
});
