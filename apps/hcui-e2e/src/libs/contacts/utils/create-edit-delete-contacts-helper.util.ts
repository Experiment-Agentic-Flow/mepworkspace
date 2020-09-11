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

export async function createContactWithMandatoryField(lastName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsPage.clickCreateNewButton();
	await contactsDetailsPage.isCreateButtonDisplayed();	
    await contactsDetailsPage.enterValueInLastNameField(lastName);
    await contactsDetailsPage.clickSaveButton();     
}

export async function cancelCreateNewContact(firstName: string, lastName: string, Email: string, companyName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsPage.clickCreateNewButton();
	await contactsDetailsPage.isCreateButtonDisplayed();
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(lastName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.clickCancelButton();     
}

export async function backToContactsWhileAddingContact(lastName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsPage.clickCreateNewButton();
	await contactsDetailsPage.isCreateButtonDisplayed();	
    await contactsDetailsPage.enterValueInLastNameField(lastName);
    await contactsDetailsPage.clickBackToContactsButton();     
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

export async function editMandatoryFieldForContact(lastName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsDetailsPage.clickFirstContact();
    await contactsDetailsPage.emptyLastNameForm();
	await contactsDetailsPage.enterValueInLastNameField(lastName);
    await contactsDetailsPage.clickSaveButton();     
}

export async function cancelEditContact(firstName: string, lastName: string, Email: string, companyName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsDetailsPage.clickFirstContact();
    await contactsDetailsPage.emptyAllForms();
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(lastName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.clickCancelButton();     
}

export async function deleteContact() {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsDetailsPage.clickFirstContact();
    await contactsDetailsPage.clickDeleteButton()
    await contactsDetailsPage.isAlertDialogDisplayed();
    await contactsDetailsPage.acceptAlert();     
}


