import { element, by } from 'protractor';

export class SitesDetailsPage {
  //Locators for elements in 'Sites' and 'Create New Site' Screens
  createButton = element(by.id('okSiteButton'));
  cancelButton = element(by.id('cancelSiteButton'));
  backToSitesButton = element(by.id('backToSites'));
  saveButton = element(by.id('okSiteButton'));
  deleteButton = element(by.id('deleteAnchor'));

  sitesPageTitle = element(by.id('sitesPageTitle'));
  editSitePageTitle = element(by.id('sitesPageTitle'));

  tableSites = element.all(by.className('dx-datagrid-table dx-datagrid-table-fixed'));
  tableSitesItems = element.all(by.className('dx-row dx-data-row dx-row-lines'));

  titleDetails = element(by.id('siteDetailsGroupTitle'));

  labelSiteName = element.all(by.css("#siteForm label")).get(0);
  labelAddress = element.all(by.css("#siteForm label")).get(1);
  labelAddrLine1 = element.all(by.css("#siteForm label")).get(2);
  labelAddrLine2 = element.all(by.css("#siteForm label")).get(3);
  labelCity = element.all(by.css("#contactForm label")).get(4);
  labelState = element.all(by.css("#contactForm label")).get(5);
  labelPostalCode = element.all(by.css("#contactForm label")).get(6);
  labelCountry = element.all(by.css("#contactForm label")).get(7);

  formSiteName = element(by.css("[name='name']"));
  formAddrLine1 = element(by.css("[formcontrolname='addressLine1']"));
  formAddrLine2 = element(by.css("[formcontrolname='addressLine2']"));
  formCity = element(by.css("[name='city']"));
  formState = element(by.css("[name='stateProvince']"));
  formPostalCode = element(by.css("[name='postalCode']"));
  formCompany = element(by.css("[name='company']"));
  formCountry = element(by.css("input[role='combobox']"));

  listCountries = element.all(by.className('country-dropdown'));

  alertDialog = element(by.className('dx-dialog dx-overlay dx-popup dx-widget dx-visibility-change-handler'));
  alertButtons = element.all(by.className('dx-item dx-toolbar-item dx-toolbar-button'));

  //Methods to check elements are displayed

  async isCreateNewSiteTitleDisplayed(): Promise<boolean> {
    return await this.sitesPageTitle.isDisplayed().then(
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
  async isEditSiteTitleDisplayed(): Promise<boolean> {
    return await this.editSitePageTitle.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isFormSiteNameDisplayed(): Promise<boolean> {
    return await this.formSiteName.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isFormAddrLine1Displayed(): Promise<boolean> {
    return await this.formAddrLine1.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isFormAddrLine2Displayed(): Promise<boolean> {
    return await this.formAddrLine2.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isFormCityDisplayed(): Promise<boolean> {
    return await this.formCity.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isFormStateDisplayed(): Promise<boolean> {
    return await this.formState.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isFormPostalCodeDisplayed(): Promise<boolean> {
    return await this.formPostalCode.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
   async isFormCountryDisplayed(): Promise<boolean> {
     return await this.formCountry.isDisplayed().then(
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
  async isBackToSitesButtonDisplayed(): Promise<boolean> {
    return await this.backToSitesButton.isDisplayed().then(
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
  async getCreateNewSiteTitleText(): Promise<string> {
    return await this.sitesPageTitle.getText();
  }
  async getDetailsTitleText(): Promise<string> {
    return await this.titleDetails.getText();
  }
  async getEditSiteTitleText(): Promise<string> {
    return await this.editSitePageTitle.getText();
  }
  async getLableSiteNameText(): Promise<string> {
    return await this.labelSiteName.getText();
  }
  async getLableAddrLine1Text(): Promise<string> {
    return await this.labelAddrLine1.getText();
  }
  async getLableAddrLine2Text(): Promise<string> {
    return await this.labelAddrLine2.getText();
  }
  async getLableCityText(): Promise<string> {
    return await this.labelCity.getText();
  }
  async getLableStateText(): Promise<string> {
    return await this.labelState.getText();
  }
  async getLablePostalCodeText(): Promise<string> {
    return await this.labelPostalCode.getText();
  }
  async getLableCountryText(): Promise<string> {
    return await this.labelCountry.getText();
  }
  async getCreateButtonText(): Promise<string> {
    return await this.createButton.getText();
  }
  async getCancelButtonText(): Promise<string> {
    return await this.cancelButton.getText();
  }
  async getBackToSitesButtonText(): Promise<string> {
    return await this.backToSitesButton.getText();
  }
  async getDeleteButtonText(): Promise<string> {
    return await this.deleteButton.getText();
  }
  async getAlertText(): Promise<string> {
    return await this.alertDialog.getText();
  }


  //Methods to click buttons
  async clickSaveButton(): Promise<void> {
    return await this.createButton.click();
  }
  async clickCancelButton(): Promise<void> {
    return await this.cancelButton.click();
  }
  async clickDeleteButton(): Promise<void> {
    return await this.deleteButton.click();
  }
  async clickBackToSitesButton(): Promise<void> {
    return await this.backToSitesButton.click();
  }

    //Method to select a country from the drop-down
    async clickDropdownCountry(): Promise<void> {
      return await this.formCountry.click();
    }
    async selectOneCountry(): Promise<void> {
      return await this.listCountries.get(0).click();
    }
    async selectOtherCountry(): Promise<void> {
      return await this.listCountries.get(10).click();
    }

  //Method to add values in respective fields
  async enterValueInSiteNameField(value: string): Promise<void> {
    await this.formSiteName.sendKeys(value);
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
     await this.formCountry.sendKeys(value);
   }

  //Method to get the all the items in Sites Overview Table
  async getSitesTableItems(): Promise<string> {
    return await this.tableSitesItems.getText();
  }
  async getSiteFromTable(index: number): Promise<string> {
    return await this.tableSitesItems.get(index).getText();
  }
  // async getSitesTableSecondItem(): Promise<string> {
  //   return await this.tableSitesItems.get(1).getText();
  // }

  //Method to ckick on the first site of the list
  async clickFirstSite(): Promise<void> {
    return await this.tableSitesItems.get(0).click();
  }

  //Method to delete created site
  async deleteSite(): Promise<void> {
    return await this.clickDeleteButton();
  }

  //Method to empty forms before editing
  async emptyAllForms(): Promise<void> {
    await this.formSiteName.clear();
    await this.formAddrLine1.clear();
    await this.formAddrLine2.clear();
    await this.formCity.clear();
    await this.formState.clear();
    await this.formPostalCode.clear();
  }  
  async emptySiteNameForm(): Promise<void> {
    await this.formSiteName.clear();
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
