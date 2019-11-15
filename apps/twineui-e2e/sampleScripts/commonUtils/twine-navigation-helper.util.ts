import { browser, by } from "protractor";
import { browserWaitUntilElementIsClickable } from "../../../../common_e2e_files/utils/browser-wait-helper.util";
import { LogInPage } from "../authenticate/pages/login.page";
//import { LogonPage } from '../../../../common_e2e_files/pages/authenticate/logon.page';


export class TwineNavigationHelperUtil {
  

  static timeout = 120000;


  public async navigateToLogInUrl(): Promise<void> {
    
    const logInPage = new LogInPage();
    
    await browser.get(browser.params.baseUrl);

    await browserWaitUntilElementIsClickable(logInPage.signInButton, TwineNavigationHelperUtil.timeout);

    //const logonPage = new LogonPage();

    //let url =  await browser.baseUrl;
    //await logonPage.getPage(url);

  };

  /*
  public async navigateToURLAndLogon(username, password): Promise<any> {


      const logonPage = new LogonPage();

      // Enter Email address 
      await logonPage.enterTwineEmail(username);      

      // Enter Password 
      await logonPage.enterTwinePassword(password);

      // Click Sign In 
      await logonPage.clickTwineSignInButton();        

  };
  */

}; // end TwineNavigationHelperUtil