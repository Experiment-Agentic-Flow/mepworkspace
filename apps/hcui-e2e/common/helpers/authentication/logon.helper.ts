import { browser } from 'protractor/built';
import { LogonPage } from '../../../page-models/authentication/logon.page';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { CustomerHelper } from '../common/customer.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';

export class LogonHelper {
  constructor() {
    this.LogonPage = new LogonPage();
  }

  LogonPage: LogonPage;

  public async Logon(email: string, password: string) {
    await this.LogonPage.EnterEmail(email);
    await this.LogonPage.ClickNextButton();
    await browser.sleep(1000);

    await this.LogonPage.EnterPassword(password);
    await this.LogonPage.ClickSignIn();
  }

  public async LogonTest(email: string, password: string) {
    await this.Logon(email, password);
    await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
    await new EstimatesPage().ClickAcceptEULA();
  }

  public async VerifyInvalidLogon() {
    return await this.LogonPage.ReturnFailedLogonMessage();
  }

  public async VerifyLogon() {
    return await browser.getTitle();
  }
} // End of LogonHelper
