import { browser } from 'protractor/built';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { LogonPage } from '../../../page-models/authentication/logon.page';
import { CustomerHelper } from '../common/customer.helper';

export class LogonHelper {
  constructor() {
    this.LogonPage = new LogonPage();
  }

  LogonPage: LogonPage;

  public async Logon(email: string, password: string) {
    await browser.sleep(1500);
    await this.LogonPage.ClickAcceptCookies();
    await browser.sleep(1000);
    await this.LogonPage.EnterEmail(email);
    await browser.sleep(1000);
    await this.LogonPage.ClickNextButton();
    await browser.sleep(1000);

    await this.LogonPage.EnterPassword(password);
    await this.LogonPage.ClickSignIn();
    await browser.sleep(3000);
  }

  public async LogonTest(email: string, password: string) {
    await this.Logon(email, password);
    await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
  }

  public async VerifyInvalidLogon() {
    return await this.LogonPage.ReturnFailedLogonMessage();
  }

  public async VerifyLogon() {
    await browser.sleep(3000);
    return await browser.getTitle();
  }
} // End of LogonHelper
