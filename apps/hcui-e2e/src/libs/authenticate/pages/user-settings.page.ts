import { browser, by } from 'protractor';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';

export class UserSettingsPage {
  mcaaTokenButton = browser.element(by.id('mcaaTokenButton'));
  mcaaLinkDate = browser.element(by.id('mcaaLinkDate'));
  signOutButton = browser.element(by.id("settingsLogout"));
  contractManagementLink = browser.element(by.id("contracMenuLink"));
  signOutPromptButton = browser.element.all(by.css(".dx-button-content")).last();
  customerName = browser.element(by.css('.company-name'));

  async clickMcaaTokenButton(): Promise<void> {
    await this.mcaaTokenButton.click();
    await browserWaitUntilUrlIs(browser.baseUrl + '/mcaaauthentication', 120000);
  }

  async clickContractManagementLink(): Promise<void> {
    await this.contractManagementLink.click();
    await browserWaitUntilUrlIs("http://test.mep-jasper.com/#/dashboard", 120000);
  }

  async isContractManagementDisplayed(): Promise<boolean> {
    return await this.contractManagementLink.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
}

async verifyContractManagementLink(): Promise<boolean> {
  browser.driver.getAllWindowHandles().then(function(handles) {
    browser.driver.switchTo().window(handles[1]).then(function(){
      browser.getTitle().then(function(webpagetitle){
      if (webpagetitle === 'Contract Management'){
        return true;
        }
      });
      browser.driver.close();
      browser.driver.switchTo().window(handles[0]);
    });
    });
  return true;
}

  async getCurrentdate(): Promise<string> {
    const today = new Date();

    const options = {
      year: "2-digit",
      month: "numeric",
      day: "numeric"
    };

    const formattedToday = today.toLocaleDateString("en", options);
    return formattedToday;
  }

  async clickSignOutButton(): Promise<void> {
    await this.signOutButton.click();
  }

  async clickSignOutPromptButton(): Promise<void> {
    await this.signOutPromptButton.click();
  }

  async isMcaaTokenButtonDisplayed(): Promise<boolean> {
    return await this.mcaaTokenButton.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async getCustomerName(): Promise<string> {
    return await this.customerName.getText();
  }
}