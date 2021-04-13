import { element, by } from 'protractor';
import { browserWaitUntilElementIsClickable } from '../../../libs/common/utils/browser-wait-helper.util';

export class ContactsDetailsPage {
  //Locators for elements in 'Contacts' and 'Create New Contact' Screens
  createButton = element(by.id('createNewContact'));
  cancelButton = element(by.id('cancelCreateNewContact'));
  closeButton = element(by.id('closePanel'));
  backToContactsButton = element(by.id('backToContacts'));
  saveButton = element(by.id('createNewContact'));
  deleteButton = element(by.className('theme-button-delete-icon'));

  sliderPanel = element(by.id('contactsPanel'));

  contactsPageTitle = element(by.id('contactsPageTitle'));
  editContactPageTitle = element(by.className('title'));

  tableContacts = element.all(by.className('dx-datagrid-table dx-datagrid-table-fixed'));
  tableContactsItems = element.all(by.className('dx-row dx-data-row dx-row-lines'));

  titleDetails = element(by.id('contactDetailsGroupTitle'));

  labelFirstName = element.all(by.css('#contactForm label')).get(0);
  labelLastName = element.all(by.css('#contactForm label')).get(1);
  labelEmail = element.all(by.css('#contactForm label')).get(2);
  labelCompany = element.all(by.css('#contactForm label')).get(3);

  formFirstName = element(by.css("[name='firstName']"));
  formLastName = element(by.css("[name='lastName']"));
  formEmail = element(by.css("[name='email']"));
  formTelephone = element(by.css("[name='phoneNumber']"));
  formCompany = element(by.css("[name='company']"));
  formAddrLine1 = element(by.name('addressLine1'));
  formAddrLine2 = element(by.name('addressLine2'));
  formCity = element(by.xpath("//input[@name='city']"));
  formState = element(by.xpath("//input[@name='stateProvince']"));
  formPostalCode = element(by.xpath("//input[@name='postalCode']"));
  formCountries = element(by.className('country-select-container'));
  dropdownCountries = element(by.className('ng-arrow-wrapper'));

  adressAll = element.all(by.id('address'));

  listCountries = element.all(by.className('ng-dropdown-panel-items scroll-host'));

  alertDialog = element(by.className('dx-dialog dx-overlay dx-popup dx-widget dx-visibility-change-handler'));
  alertButtons = element.all(by.className('dx-item dx-toolbar-item dx-toolbar-button'));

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
  async isSliderPanelDisplayed(): Promise<boolean> {
    return await this.sliderPanel.isDisplayed().then(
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
  async isEditContactTitleDisplayed(): Promise<boolean> {
    return await this.editContactPageTitle.isDisplayed().then(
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
  async isCreateButtonDisplayed(): Promise<boolean> {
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
  async isSaveButtonDisplayed(): Promise<boolean> {
    return await this.saveButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isDeleteButtonDisplayed(): Promise<boolean> {
    return await this.deleteButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isAlertDialogDisplayed(): Promise<boolean> {
    return await this.alertDialog.isDisplayed().then(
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
  async getEditContactTitleText(): Promise<string> {
    return await this.editContactPageTitle.getText();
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
  async getCreateButtonText(): Promise<string> {
    return await this.createButton.getText();
  }
  async getCancelButtonText(): Promise<string> {
    return await this.cancelButton.getText();
  }
  async getBackToContactsButtonText(): Promise<string> {
    return await this.backToContactsButton.getText();
  }
  async getDeleteButtonText(): Promise<string> {
    return await this.deleteButton.getText();
  }
  async getAlertText(): Promise<string> {
    return await this.alertDialog.getText();
  }

  // Check values for Address

  async verifyContact(): Promise<string> {
    return await this.sliderPanel.getText();
  }

  //Method to check button is enabled or disabled
  async isCreateButtonDisabled(): Promise<string> {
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

  //Method to click buttons
  async clickSaveButton(): Promise<void> {
    await browserWaitUntilElementIsClickable(this.createButton, 120000);
    return await this.createButton.click();
  }
  async clickCancelButton(): Promise<void> {
    return await this.cancelButton.click();
  }
  async clickCloseButton(): Promise<void> {
    return await this.cancelButton.click();
  }
  async clickDeleteButton(): Promise<void> {
    return await this.deleteButton.click();
  }
  async clickBackToContactsButton(): Promise<void> {
    return await this.backToContactsButton.click();
  }
  async clickOnLastNameField(): Promise<void> {
    return await this.formLastName.click();
  }

  //Method to add values in respective fields
  async enterValueInLastNameField(value: string): Promise<void> {
    await this.formLastName.sendKeys(value);
  }
  async enterValueInFirstNameField(value: string): Promise<void> {
    await this.formFirstName.sendKeys(value);
  }
  async enterValueInEmailField(value: string): Promise<void> {
    await this.formEmail.sendKeys(value);
  }
  async enterValueInTelephoneField(value: string): Promise<void> {
    await this.formTelephone.sendKeys(value);
  }
  async enterValueInCompanyField(value: string): Promise<void> {
    await this.formCompany.sendKeys(value);
  }
  async enterValueInAddrLine1Field(value: string): Promise<void> {
    await this.formAddrLine1.sendKeys(value);
  }
  async enterValueInAddrLine2Field(value: string): Promise<void> {
    await this.formAddrLine2.sendKeys(value);
  }
  async enterValueInCityField(value: string): Promise<void> {
    await this.formCity.sendKeys(value);
  }
  async enterValueInStateField(value: string): Promise<void> {
    await this.formState.sendKeys(value);
  }
  async enterValueInPostalCodeField(value: string): Promise<void> {
    await this.formPostalCode.sendKeys(value);
  }
  async enterValueInCountryField(value: string): Promise<void> {
    return await this.dropdownCountries.sendKeys(value);
  }

  //Method to select a country from the drop-down
  async clickDropdownCountry(): Promise<void> {
    return await this.dropdownCountries.click();
  }
  async selectOneCountry(): Promise<void> {
    return await this.listCountries.get(0).click();
  }
   async selectOtherCountry(): Promise<void> {
     return await this.listCountries.get(1).click();
     }

  //Method to get the all the items in Contacts Overview Table
  async getContactsTableItems(): Promise<string> {
    return await this.tableContactsItems.getText();
  }
  async getContactsFromTable(index: number): Promise<string> {
    return await this.tableContactsItems.get(index).getText();
  }

  //Method to ckick on the first contact of the list
  async clickFirstContact(): Promise<void> {
    return await this.tableContactsItems.get(0).click();
  }

  //Method to delete created contact
  async deleteContact(): Promise<void> {
    await browserWaitUntilElementIsClickable(this.deleteButton, 120000);
    return await this.clickDeleteButton();
  }

  //Method to empty forms before editing
  async emptyAllForms(): Promise<void> {
    await this.formFirstName.clear();
    await this.formLastName.clear();
    await this.formEmail.clear();
    await this.formTelephone.clear();
    await this.formCompany.clear();
    await this.formAddrLine1.clear();
    await this.formAddrLine2.clear();
    await this.formCity.clear();
    await this.formState.clear();
    await this.formPostalCode.clear();
  }
  async emptyLastNameForm(): Promise<void> {
    await this.formLastName.clear();
  }

  //Method to accept alert
  async acceptAlert(): Promise<void> {
    return await this.alertButtons.get(1).click();
  }
  //Method to dismiss alert
  async cancelAlert(): Promise<void> {
    return await this.alertButtons.get(0).click();
  }
}
