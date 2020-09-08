import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { ContactsPage } from '../pages/contactsPage';


export async function createNewContact(firstName: string, lastName: string, Email: string, companyName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsPage.clickCreateNewButton();
	await contactsDetailsPage.isCreateButtonDisplayed();
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(lastName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.clickSaveButton();     
}

export async function editContact(firstName: string, lastName: string, Email: string, companyName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsDetailsPage.clickFirstContact();
    await contactsDetailsPage.emptyAllForms();
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(lastName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.clickSaveButton();     
}

export async function deleteContact() {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsDetailsPage.clickFirstContact();
    await contactsDetailsPage.clickDeleteButton()
    await contactsDetailsPage.isAlertDialogDisplayed();
    await contactsDetailsPage.acceptAlert();     
}


