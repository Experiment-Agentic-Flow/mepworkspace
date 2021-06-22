import { browser, by, element, protractor } from 'protractor/built'
import { LogonPage } from '../page-models/logon.page';

export class LogonHelper {
    
    constructor() {
        this.LogonPage = new LogonPage()
      }
    
      LogonPage: LogonPage;

    public async logonToSite(email: string, password: string) {
        
        await this.LogonPage.getPage();
        await browser.sleep(1000)
        await this.LogonPage.enterEmail(email); 
        await this.LogonPage.clickNextButtonTidLogon();
        await this.LogonPage.enterPassword(password);
        await this.LogonPage.clickAcceptCookiesButton();
        await this.LogonPage.clickSignIn();
    };
    
}; //end LogonHelper