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
 
}; // end LogonHelper