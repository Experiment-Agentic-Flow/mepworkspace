import { browser, by, element, protractor } from 'protractor/built'
import { LogonPage } from '../page-models/logon.page';

export class NavigationHelper {
    
    public async logonToSite(email: string, password: string) {

        const logonPage = new LogonPage();

        await logonPage.getPage();
        await logonPage.clickAcceptCookiesButton();
        await logonPage.enterEmail(email); 
        await logonPage.clickNextButtonTidLogon();
        await logonPage.enterPassword(password);
        await logonPage.clickSignIn();
        
    };
};