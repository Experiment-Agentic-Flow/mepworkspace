import { browser } from 'protractor/built';
import { LogonPage } from '../../../page-models/authentication/logon.page';

export var _logonPage: LogonPage = new LogonPage();

export class LogonHelper {
  public async Logon(email, password): Promise<any> {
    await _logonPage.EnterEmail(email);
    await _logonPage.ClickNextButton();
    await browser.sleep(1000);

    await _logonPage.EnterPassword(password);
    await _logonPage.ClickSignIn();
  }

  public async VerifyInvalidLogon(): Promise<any> {
    return await _logonPage.ReturnFailedLogonMessage();
  }

  public async VerifyLogon(): Promise<any> {
    return await browser.getTitle();
  }
} // End of LogonHelper
