import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { ContactsPage } from '../pages/contactsPage';


export async function createNewContact(firstName: string, contactName: string, Email: string, companyName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsPage.clickCreateNewButton();
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(contactName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.clickSaveButton();     
}

// export async function createContactWithMandatoryField(lastName: string) {
//     const contactsPage = new ContactsPage();
//     const contactsDetailsPage = new ContactsDetailsPage();
//     await contactsPage.clickCreateNewButton();
//     await contactsDetailsPage.enterValueInLastNameField(lastName);
//     await contactsDetailsPage.clickSaveButton();     
// }

export async function cancelCreateNewContact(firstName: string, contactName: string, Email: string, companyName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsPage.clickCreateNewButton();
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(contactName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.clickCancelButton();     
}

export async function backToContactsWhileAddingContact(lastName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsPage.clickCreateNewButton();
    await contactsDetailsPage.enterValueInLastNameField(lastName);
    await contactsDetailsPage.clickBackToContactsButton();     
}

export async function editContact(firstName: string, contactName: string, Email: string, companyName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsDetailsPage.clickFirstContact();
    await contactsDetailsPage.emptyAllForms();
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(contactName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.clickSaveButton();     
}

// export async function editMandatoryFieldForContact(lastName: string) {
//     const contactsPage = new ContactsPage();
//     const contactsDetailsPage = new ContactsDetailsPage();
//     await contactsDetailsPage.clickFirstContact();
//     await contactsDetailsPage.emptyLastNameForm();
// 	await contactsDetailsPage.enterValueInLastNameField(lastName);
//     await contactsDetailsPage.clickSaveButton();     
// }

export async function cancelEditContact(firstName: string, contactName: string, Email: string, companyName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsDetailsPage.clickFirstContact();
    await contactsDetailsPage.emptyAllForms();
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(contactName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.clickCancelButton();     
}

export async function deleteContact(contactName: String) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    let noOfContacts = await contactsPage.rowContacts.count();
    for (let contactsNumber = 0; contactsNumber < noOfContacts; contactsNumber++) {
        const contactNameText = await contactsPage.contactsName.getText();
        if (contactNameText === contactName) {
            await contactsPage.contactsName.click();
            await contactsDetailsPage.clickDeleteButton();
            await contactsDetailsPage.isAlertDialogDisplayed();
            await contactsDetailsPage.acceptAlert();
        }
    }
}



