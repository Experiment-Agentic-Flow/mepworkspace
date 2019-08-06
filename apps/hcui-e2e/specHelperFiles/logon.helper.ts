import {browser, by, element, $, $$} from 'protractor/built'; 
import { LogonPage } from '../../../common_e2e_files/pages/authenticate/logon.page';


 
export class LogonHelper {

    public logon(email, password): any {

        let logonPage = new LogonPage();
 
        // Enter Email address 
        logonPage.enterEmail(email); 
 
        // Enter Password 
        logonPage.enterPassword(password);
 
        // Click Sign In 
        logonPage.clickSignIn();        
 
    }; 
 
    public verifyLogon(): any {        
 
        // returns the title of the page 
        return browser.getTitle();

    };

    public invalidLogon(email, password): any {

        this.logon(email, password);

    };

    public verifyInvalidLogon(): any {        
 
        // returns the error text
        //return element(by.id('error')).getText();
        let logonPage = new LogonPage();

        let result = logonPage.returnFailedLogonMessage();

        return result;

    };

}; // end LogonHelper