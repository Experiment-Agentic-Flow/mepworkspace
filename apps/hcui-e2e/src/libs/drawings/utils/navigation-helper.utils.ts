import { browser, by, element, $, $$ } from 'protractor';
import { LogInPage } from '../pages/logIn.page';
import { HoneycombUIPage } from '../pages/honeycomb-index.page';

export class NavigationHelperUtil {

    navigateToLogInPage() : any {
        browser.driver.manage().window().maximize();
        browser.driver.get('http://localhost:4200');
        browser.driver.sleep(5000);
    };

    navigateToDrawingsPage(): any {
        this.navigateToLogInPage();

        let logInPage = new LogInPage();

        logInPage.logIn('trimbleQA@gmail.com','Golden81!');
               
        let honeycombUIPage = new HoneycombUIPage();

        honeycombUIPage.clickDrawingsLink();
    };


};