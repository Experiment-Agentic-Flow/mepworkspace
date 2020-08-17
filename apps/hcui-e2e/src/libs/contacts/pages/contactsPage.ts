import { browser, ElementFinder, element, by, protractor, promise, ExpectedConditions } from 'protractor'
import { CommonModules } from '../utils/commonModules';
import { resolve } from 'url';
import { Value } from '@hcworkspace/teklamep/shared/data-access-msds';

const commonModules = new CommonModules();
const tmp1 = 0, tmp2 = 0;
const count1 = 0, count2 = 0;
const j = 0, k = 0;
const t1 = 0, t2 = 0;

export class ContactsPage {

    //Locators for elements in 'Contacts' and 'Create New Contact' Screens
    btCreateNew = element(by.id("createNewContact"));
    btSave = element(by.id("okContactButton"));
    btCancel = element(by.id("cancelContactButton"));
    btBackToContacts = element(by.id("backToContacts"));
    btDelete = element(by.id("editContactDelete"));
    btReset = element(by.css("mep-edit-contact .col-auto .btn.btn-secondary"));
    lsHeaderName = element.all(by.css(".dx-datagrid-text-content")).get(1);
    lsHeaderEmail = element.all(by.css(".dx-datagrid-text-content")).get(2);
    lsHeaderCompany = element.all(by.css(".dx-datagrid-text-content")).get(3);

    waitForTitleEnglish = element(by.id(`contacts-title`));
    waitForAddContactsTitleEnglish = element(by.className('contactsPageTitle'));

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

    dialogMessage = browser.element(by.className('dx-dialog-message'));

    //Methods to perform operations on web elements
    // async clickCreateNew(): Promise<void> {
    //     browser.sleep(2000);
    //     this.btCreateNew.click();
    // }
    async clickCreateNew(): Promise<void> {
        await this.btCreateNew.click();
        await browser.wait(ExpectedConditions.or(
            ExpectedConditions.urlIs(browser.baseUrl + '/contacts/details')),5000);
    }

    async clickSave(): Promise<void> {
        this.btSave.click();
    }

    async clickCancel(): Promise<void> {
        this.btCancel.click();
    }

    async clickDelete(): Promise<void> {
        this.btDelete.click();
    }

    async clickBackToContacts(): Promise<void> {
        await this.btBackToContacts.click();
    }

    async enterFirstName(val): Promise<void> {
        this.txtFirstName.clear();
        this.txtFirstName.sendKeys(val);
    }

    async enterLastName(val): Promise<void> {
        this.txtLastName.clear();
        this.txtLastName.sendKeys(val);
    }
	
    async enterEmail(val): Promise<void> {
        this.txtEmail.clear();
        this.txtEmail.sendKeys(val);
    }	

    async enterCompanyName(val): Promise<void> {
        this.txtCompanyName.clear();
        this.txtCompanyName.sendKeys(val);
    }

    //Methods to check elements are displayed
    async isContactsTitleDisplayed(): Promise<boolean> {
        return await this.waitForTitleEnglish.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }
    async isButtonCreateNewDisplayed(): Promise<boolean> {
        return await this.btCreateNew.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }
    async isTableContactsDisplayed(): Promise<boolean> {
        return await this.btCreateNew.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }
    async isHeaderNameDisplayed(): Promise<boolean> {
        return await this.lsHeaderName.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }
    async isHeaderEmailDisplayed(): Promise<boolean> {
        return await this.lsHeaderEmail.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }
    async isHeaderCompanyDisplayed(): Promise<boolean> {
        return await this.lsHeaderCompany.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }
    async isCreateNewContactTitleDisplayed(): Promise<boolean> {
        return await this.waitForAddContactsTitleEnglish.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })    
    }
    async isDetailsTitleDisplayed(): Promise<boolean> {
        return await this.wfDetails.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })    
    }
    async isFormFirstNameDisplayed(): Promise<boolean> {
        return await this.formFirstName.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })    
    }
    async isFormLastNameDisplayed(): Promise<boolean> {
        return await this.formLastName.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })    
    }
    async isFormEmailDisplayed(): Promise<boolean> {
        return await this.formEmail.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })    
    }
    async isFormCompanyDisplayed(): Promise<boolean> {
        return await this.formCompany.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })    
    }
    async isSaveButtonDisplayed(): Promise<boolean> {
        return await this.btSave.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })    
    }
    async isCancelButtonDisplayed(): Promise<boolean> {
        return await this.btCancel.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })    
    }
    async isBackToContactsButtonDisplayed(): Promise<boolean> {
        return await this.btBackToContacts.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })    
    }

    //Methods to check texts are correct
    async getContactsTitleText(): Promise<string> {
        return await this.waitForTitleEnglish.getText();
    }
    async getButtonCreateNewText(): Promise<string> {
        return await this.btCreateNew.getText();
    }
    async getHeaderNameText(): Promise<string> {
        return await this.lsHeaderName.getText();
    }
    async getHeaderEmailText(): Promise<string> {
        return await this.lsHeaderEmail.getText();
    }
    async getHeaderCompanyText(): Promise<string> {
        return await this.lsHeaderCompany.getText();
    }
    async getCreateNewContactTitleText(): Promise<string> {
        return await this.waitForAddContactsTitleEnglish.getText();
    }
    async getDetailsTitleText(): Promise<string> {
        return await this.wfDetails.getText();
    }
    async getLableFirstNameText(): Promise<string> {
        return await this.lbFirstName.getText();
    }
    async getLableLastNameText(): Promise<string> {
        return await this.lbLastName.getText();
    }
    async getLableEmailText(): Promise<string> {
        return await this.lbEmail.getText();
    }
    async getLableCompanyText(): Promise<string> {
        return await this.lbCompany.getText();
    }
    async getSaveButtonText(): Promise<string> {
        return await this.btSave.getText();
    }
    async getCancelButtonText(): Promise<string> {
        return await this.btCancel.getText();
    }
    async getBackToContactsButtonText(): Promise<string> {
        return await this.btBackToContacts.getText();
    }
    //Method to check button is enabled or disabled
    async isSaveButtonEnabled(): Promise<boolean> {
        return await this.btSave.isEnabled().then(()=>{
            return true;
        },()=>{
            return false;
        })    
    }
    async isSaveButtonDisabled(): Promise<boolean> {
        return await this.btSave.isEnabled().then(()=>{
            return false;
        },()=>{
            return true;
        })    
    }
    async isCancelButtonEnabled(): Promise<boolean> {
        return await this.btCancel.isEnabled().then(()=>{
            return true;
        },()=>{
            return false;
        })    
    }
    //Method to count elements in respective fields
    async getNumberOfContactsInTable(): Promise<Number> {
        return await this.tbContactsItems.count();
    }
    //Method to get the dialog message
    async getDialogMessage(): Promise<void> {
        return await commonModules.waitForAlert();
        const alert = browser.switchTo().alert();      
    }

    //Method to get the alert text

    //Method to enter details in respective fields
    async enterDetails(elementIdentifier, value, index): Promise<void> {
        elementIdentifier.get(index).clear();
        elementIdentifier.get(index).sendKeys(value);
    }     

    //Method to add new contacts
    async addContact(fName, lName, eMail, cmpName): Promise<void> {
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





