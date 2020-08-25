import { ContactsPage } from '../pages/contactsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { browser } from 'protractor';
import { navigateToContactsPage} from '../../common/utils/navigation-helper.util';

describe('Verify contacts overview page', () => {
  const contactsPage = new ContactsPage();
  beforeAll(async done => {
    await login();
    await navigateToContactsPage();
    done();
  });
  it('Verify Contacts title in contacts screen', async () => {
    expect(await contactsPage.isContactsTitleDisplayed()).toBe(true);
    expect(await contactsPage.getContactsTitleText()).toEqual('Contacts');
  });
  it('Verify create new contact button in contacts screen', async () => {
    expect(await contactsPage.isButtonCreateNewDisplayed()).toBe(true);
    expect(await contactsPage.getButtonCreateNewText()).toEqual('Create New');
  });
  it('Verify contacts table is present', async () => {
    expect(await contactsPage.isTableContactsDisplayed()).toBe(true);
  });
  it('Verify contacts list headers', async () => {
    expect(await contactsPage.isHeaderNameDisplayed()).toBe(true);
    expect(await contactsPage.getHeaderNameText()).toEqual('Name');
    expect(await contactsPage.isHeaderEmailDisplayed()).toBe(true);
    expect(await contactsPage.getHeaderEmailText()).toEqual('Email');
    expect(await contactsPage.isHeaderCompanyDisplayed()).toBe(true);
    expect(await contactsPage.getHeaderCompanyText()).toEqual('Company');
  });
});
