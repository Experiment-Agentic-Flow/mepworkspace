import { browser, element, by } from 'protractor';
import { ContactsPage } from './contactsPage';
import { DotNetRequestMessageService } from '@hcworkspace/teklamep/shared/web-browser-bridge';

export class ContactsDetailsPage {
  //Locators for elements in 'Contacts' and 'Create New Contact' Screens
  createButton = element(by.id('okContactButton'));
  cancelButton = element(by.id('cancelContactButton'));
  backToContactsButton = element(by.id('backToContacts'));

  contactsPageTitle = element(by.id('contactsPageTitle'));

  tableContacts = element.all(by.className('dx-datagrid-table dx-datagrid-table-fixed'));
  tableContactsItems = element.all(by.className('dx-row dx-data-row dx-row-lines'));

  titleDetails = element(by.id('contactDetailsGroupTitle'));

  labelFirstName = element(by.xpath("//label[.='First Name']"));
  labelLastName = element(by.xpath("//label[.='Last Name *']"));
  labelEmail = element(by.xpath("//label[.='Email']"));
  labelCompany = element(by.xpath("//label[.='Company']"));

  formFirstName = element(by.css("[name='firstName']"));
  formLastName = element(by.css("[name='lastName']"));
  formEmail = element(by.css("[name='email']"));
  formCompany = element(by.css("[name='company']"));

  
  //Method to nvigate to contacts details page
  async navigateToContactsDetailsPage(): Promise<void> {
    await browser.get(browser.baseUrl + '/contacts/details');
  }

  //Methods to check elements are displayed
  
  async isCreateNewContactTitleDisplayed(): Promise<boolean> {
    return await this.contactsPageTitle.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isDetailsTitleDisplayed(): Promise<boolean> {
    return await this.titleDetails.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isFormFirstNameDisplayed(): Promise<boolean> {
    return await this.formFirstName.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isFormLastNameDisplayed(): Promise<boolean> {
    return await this.formLastName.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isFormEmailDisplayed(): Promise<boolean> {
    return await this.formEmail.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isFormCompanyDisplayed(): Promise<boolean> {
    return await this.formCompany.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isSaveButtonDisplayed(): Promise<boolean> {
    return await this.createButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isCancelButtonDisplayed(): Promise<boolean> {
    return await this.cancelButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isBackToContactsButtonDisplayed(): Promise<boolean> {
    return await this.backToContactsButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  //Methods to check texts are correct
  async getCreateNewContactTitleText(): Promise<string> {
    return await this.contactsPageTitle.getText();
  }
  async getDetailsTitleText(): Promise<string> {
    return await this.titleDetails.getText();
  }
  async getLableFirstNameText(): Promise<string> {
    return await this.labelFirstName.getText();
  }
  async getLableLastNameText(): Promise<string> {
    return await this.labelLastName.getText();
  }
  async getLableEmailText(): Promise<string> {
    return await this.labelEmail.getText();
  }
  async getLableCompanyText(): Promise<string> {
    return await this.labelCompany.getText();
  }
  async getSaveButtonText(): Promise<string> {
    return await this.createButton.getText();
  }
  async getCancelButtonText(): Promise<string> {
    return await this.cancelButton.getText();
  }
  async getBackToContactsButtonText(): Promise<string> {
    return await this.backToContactsButton.getText();
  }
  
 
  //Method to check button is enabled or disabled
  async isSaveButtonDisabled(): Promise<string> {
    return await this.createButton.getAttribute('disabled');   
  }

  async isCancelButtonEnabled(): Promise<boolean> {
    return await this.cancelButton.isEnabled().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  //Method to count elements in respective fields
  async enterValueInLastNameField(value: string): Promise<void> {
    await this.formLastName.sendKeys(value);
  }

  //Method to click on Create New button
  async clickCreateNewButton(): Promise<void> {
    const contactsPage = new ContactsPage()
    await contactsPage.createNewButton.click();    
  }
}
