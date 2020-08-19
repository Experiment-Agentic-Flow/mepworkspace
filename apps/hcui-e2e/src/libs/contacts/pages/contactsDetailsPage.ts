import { browser, element, by } from 'protractor';

export class ContactsDetailsPage {
  //Locators for elements in 'Contacts' and 'Create New Contact' Screens
  btSave = element(by.id('okContactButton'));
  btCancel = element(by.id('cancelContactButton'));
  btBackToContacts = element(by.id('backToContacts'));

  lsHeaderName = element.all(by.css('.dx-datagrid-text-content')).get(1);
  lsHeaderEmail = element.all(by.css('.dx-datagrid-text-content')).get(2);
  lsHeaderCompany = element.all(by.css('.dx-datagrid-text-content')).get(3);

  contactsPageTitle = element(by.id('contactsPageTitle'));

  tbContacts = element.all(by.className('dx-datagrid-table dx-datagrid-table-fixed'));
  tbContactsItems = element.all(by.className('dx-row dx-data-row dx-row-lines'));

  wfDetails = element(by.id('contactDetailsGroupTitle'));

  lbFirstName = element(by.xpath("//label[.='First Name']"));
  lbLastName = element(by.xpath("//label[.='Last Name *']"));
  lbEmail = element(by.xpath("//label[.='Email']"));
  lbCompany = element(by.xpath("//label[.='Company']"));

  formFirstName = element(by.css("[name='firstName']"));
  formLastName = element(by.css("[name='lastName']"));
  formEmail = element(by.css("[name='email']"));
  formCompany = element(by.css("[name='company']"));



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
    return await this.wfDetails.isDisplayed().then(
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
    return await this.btSave.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isCancelButtonDisplayed(): Promise<boolean> {
    return await this.btCancel.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isBackToContactsButtonDisplayed(): Promise<boolean> {
    return await this.btBackToContacts.isDisplayed().then(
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
    return await this.btSave.isEnabled().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isSaveButtonDisabled(): Promise<boolean> {
    return await this.btSave.isEnabled().then(()=>{
        return false;
    },()=>{
        return true;
    })    
}
  async isCancelButtonEnabled(): Promise<boolean> {
    return await this.btCancel.isEnabled().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  //Method to count elements in respective fields
  async getNumberOfContactsInTable(): Promise<Number> {
    return await this.tbContactsItems.count();
  }

  //Method to enter details in respective fields
  async enterDetails(elementIdentifier, value, index): Promise<void> {
    elementIdentifier.get(index).clear();
    elementIdentifier.get(index).sendKeys(value);
  }
}
