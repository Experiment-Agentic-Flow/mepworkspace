import { ContactsDetailsPage } from '../pages/contactsDetailsPage';
import { ContactsPage } from '../pages/contactsPage';
import { browser } from 'protractor';


export async function createNewContact(firstName: string, contactName: string, Email: string, telephoneNumber: string, companyName: string, addrLine1: string, addrLine2: string, city: string, state: string, postalCode: string, country: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsPage.clickCreateNewButton();
    expect(await contactsDetailsPage.isSliderPanelDisplayed()).toBe(true);
    expect(await contactsDetailsPage.isFormFirstNameDisplayed()).toBe(true);
    browser.driver.manage().window().maximize();    
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(contactName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInTelephoneField(telephoneNumber);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.enterValueInAddrLine1Field(addrLine1);
    await contactsDetailsPage.enterValueInAddrLine2Field(addrLine2);
    await contactsDetailsPage.enterValueInCityField(city);
    await contactsDetailsPage.enterValueInStateField(state);
    await contactsDetailsPage.enterValueInPostalCodeField(postalCode);
      if(postalCode === "PO123") {
          await contactsDetailsPage.clickDropdownCountry();
          await contactsDetailsPage.selectOneCountry();    
      }      
    await contactsDetailsPage.clickSaveButton();  
    }   

export async function cancelCreateNewContact(firstName: string, contactName: string, Email: string, companyName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsPage.clickCreateNewButton();
    expect(await contactsDetailsPage.isSliderPanelDisplayed()).toBe(true);
    expect(await contactsDetailsPage.isFormFirstNameDisplayed()).toBe(true);
    browser.driver.manage().window().maximize();
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(contactName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.clickCancelButton();     
}

export async function closeCreateNewContact(firstName: string, contactName: string, Email: string, companyName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsPage.clickCreateNewButton();
    expect(await contactsDetailsPage.isSliderPanelDisplayed()).toBe(true);
    browser.driver.manage().window().maximize()
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(contactName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.clickCloseButton();  
}

export async function backToContactsWhileAddingContact(lastName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsPage.clickCreateNewButton();
    await contactsDetailsPage.enterValueInLastNameField(lastName);
    await contactsDetailsPage.clickBackToContactsButton();     
}

export async function editContact(firstName: string, contactName: string, Email: string, telephoneNumber: string, companyName: string, addrLine1: string, addrLine2: string, city: string, state: string, postalCode: string, country: string ) {
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsDetailsPage.clickFirstContact();
    expect(await contactsDetailsPage.isSliderPanelDisplayed()).toBe(true);
    expect(await contactsDetailsPage.isFormFirstNameDisplayed()).toBe(true);
    browser.driver.manage().window().maximize();
    await contactsDetailsPage.emptyAllForms();
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(contactName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInTelephoneField(telephoneNumber);
    await contactsDetailsPage.enterValueInCompanyField(companyName);
    await contactsDetailsPage.enterValueInAddrLine1Field(addrLine1);
    await contactsDetailsPage.enterValueInAddrLine2Field(addrLine2);
    await contactsDetailsPage.enterValueInCityField(city);
    await contactsDetailsPage.enterValueInStateField(state);
    await contactsDetailsPage.enterValueInPostalCodeField(postalCode);   
    await contactsDetailsPage.clickSaveButton();
    browser.sleep(5000);
}

export async function cancelEditContact(firstName: string, contactName: string, Email: string, telephoneNumber: string, companyName: string) {
    const contactsPage = new ContactsPage();
    const contactsDetailsPage = new ContactsDetailsPage();
    await contactsDetailsPage.clickFirstContact();
    browser.driver.manage().window().maximize();
    expect(await contactsDetailsPage.isSliderPanelDisplayed()).toBe(true);
    await contactsDetailsPage.emptyAllForms();
	await contactsDetailsPage.enterValueInFirstNameField(firstName);
    await contactsDetailsPage.enterValueInLastNameField(contactName);
    await contactsDetailsPage.enterValueInEmailField(Email);
    await contactsDetailsPage.enterValueInTelephoneField(telephoneNumber);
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
            expect(await contactsDetailsPage.isSliderPanelDisplayed()).toBe(true);
            expect(await contactsDetailsPage.isDeleteButtonDisplayed()).toBe(true);
            browser.driver.manage().window().maximize();
            await contactsDetailsPage.clickDeleteButton();
            await contactsDetailsPage.isAlertDialogDisplayed();
            await contactsDetailsPage.acceptAlert();
        }
    }
}



