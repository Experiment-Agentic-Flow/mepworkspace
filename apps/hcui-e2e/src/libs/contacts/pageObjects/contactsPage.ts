import { browser, ElementFinder, element, by, protractor, promise } from 'protractor'
import { CommonModules } from '../pageModules/commonModules';
import { resolve } from 'url';
import { ContactsData } from "../testData/contactsData.json"

const commonModules = new CommonModules();
const contactsData = ContactsData;
const tmp1 = 0, tmp2 = 0;
const count1 = 0, count2 = 0;
const j = 0, k = 0;
const t1 = 0, t2 = 0;

export class ContactsPage {

    //Locators for elements in 'Contacts' and 'Create New Contact' Screens
    btCreateNew = element(by.id("createNewContact"));
    btSave = element(by.id("okContactButton"));
    btCancel = element(by.id("cancelContactButton"));
    btDelete = element(by.id("editContactDelete"));
    btReset = element(by.css("mep-edit-contact .col-auto .btn.btn-secondary"));
    lsHeaderName = element.all(by.css(".dx-datagrid-text-content")).get(1);
    lsHeaderEmail = element.all(by.css(".dx-datagrid-text-content")).get(2);
    lsHeaderCompany = element.all(by.css(".dx-datagrid-text-content")).get(3);
    lsHeaderCreateNew = element(by.id('contactsPageTitle'));

    waitForTitleEnglish = element(by.id(`contacts-title`));

    tbContacts = element.all(by.className("dx-datagrid-table dx-datagrid-table-fixed"));
    tbContactsItems = element.all(by.className("dx-row dx-data-row dx-row-lines"));

    wfDetails = element(by.id("contactDetailsGroupTitle"));

    lbFirstName = element(by.xpath("//label[.='First Name']"));
    lbLastName = element(by.xpath("//label[.='Last Name *']"));
    lbEmail = element(by.xpath("//label[.='Email']"));
    lbCompany = element(by.xpath("//label[.='Company']"));

    formFirstName = element(by.css("[name='firstName']"));
    formLastName = element(by.css("[name='lastName']"));
    formEmail = element(by.css("[name='email']"));
    formCompany = element(by.css("[name='company']"));

    txtFirstName = element(by.id("editContactFirstName"));
    txtLastName = element(by.id("editContactLastName"));
	txtEmail = element(by.id("editContactEmail"));
    txtCompanyName = element(by.id("editContactCompanyName1"));
    txtName = element(by.id("editContactName"));

    msInvalidFeedback = element(by.css(".invalid-feedback"));
    mgFeedbackLname = element.all(by.css(".invalid-feedback")).get(0);
    mgFeedbackCmp = element.all(by.css(".invalid-feedback")).get(1);

    listDiv = element(by.css(".list-group.w-100"));
    lsContacts = element.all(by.css(".list-group-item"));
    lsCompanyName = element.all(by.xpath("//li[contains(@class,'list-group-item')]//a"));

    icLastname = element.all(by.css(".fa-user"));

    //Methods to perform operations on web elements
    clickCreateNew(): void {
        browser.sleep(1000);
        this.btCreateNew.click();
    }

    clickSave(): void {
        this.btSave.click();
    }

    clickCancel(): void {
        this.btCancel.click();
    }

    clickDelete(): void {
        this.btDelete.click();
    }

    enterFirstName(val): void {
        this.txtFirstName.clear();
        this.txtFirstName.sendKeys(val);
    }

    enterLastName(val): void {
        this.txtLastName.clear();
        this.txtLastName.sendKeys(val);
    }
	
    enterEmail(val): void {
        this.txtEmail.clear();
        this.txtEmail.sendKeys(val);
    }	

    enterCompanyName(val): void {
        this.txtCompanyName.clear();
        this.txtCompanyName.sendKeys(val);
    }


    //Method to enter details in respective fields
    enterDetails(elementIdentifier, value, index): void {
        elementIdentifier.get(index).clear();
        elementIdentifier.get(index).sendKeys(value);
    }     

    //Method to add new contacts
    addContact(fName, lName, eMail, cmpName): any {
        browser.sleep(1000);
        this.clickCreateNew();
        if (fName) {
            this.enterFirstName(fName);
        }
        if (lName) {
            this.enterLastName(lName);
        }
		if (eMail) {
            this.enterEmail(eMail);
        }
        if (cmpName) {
            this.enterCompanyName(cmpName);
        }
        }
}





