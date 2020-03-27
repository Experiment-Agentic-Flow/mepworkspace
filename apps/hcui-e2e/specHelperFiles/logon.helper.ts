import {browser, by, element, $, $$} from 'protractor/built'; 
import { LogonPage } from '../../../common_e2e_files/pages/authenticate/logon.page';


 
export class LogonHelper {

    public async logon(email, password): Promise<any> {

        const logonPage = new LogonPage();
 
        // Enter Email address 
        await logonPage.enterEmail(email);

        await logonPage.clickNextButton();
        await browser.sleep(1000);
 
        // Enter Password 
        await logonPage.enterPassword(password);
 
        // Click Sign In 
        await logonPage.clickSignIn();        
 
    }; 
 
    public async verifyLogon(): Promise<any> {

        // returns the title of the page
        let result = await browser.getTitle(); 
         
        return result;

    };

    public async invalidLogon(email, password): Promise<any> {

        const logonPage = new LogonPage();
 
        // Enter Email address 
        await logonPage.enterEmail(email);

        await logonPage.clickNextButton();
        await browser.sleep(1000);
 
        // Enter Password 
        await logonPage.enterPassword(password);
 
        // Click Sign In 
        await logonPage.clickSignIn();

    };

    public async verifyInvalidLogon(): Promise<any> {        
 
        const logonPage = new LogonPage();

        let result = await logonPage.returnFailedLogonMessage();

        return result;

    };

}; // end LogonHelper