import { browser, by, element, $, $$ } from 'protractor';
import { LogOnPage } from '../pages/logon.page';
import { HoneycombUIPage } from '../pages/honeycomb-index.page';

export class NavigationHelperUtil {

    navigateToLogOnPage() : any {
        browser.driver.get('http://localhost:4200');
        browser.driver.sleep(5000);
    };

    navigateToDrawingsPage(): any {
        this.navigateToLogOnPage();

        let logonPage = new LogOnPage();

        logonPage.logIn('trimbleQA@gmail.com','Golden81!');
               
        let honeycombUIPage = new HoneycombUIPage();

        honeycombUIPage.clickDrawingsLink();
    };


};