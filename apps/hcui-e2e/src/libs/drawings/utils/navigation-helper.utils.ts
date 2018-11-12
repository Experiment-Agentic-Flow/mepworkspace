import { browser, by, element, $, $$ } from 'protractor';
import { LoginPage } from '../pages/logIn.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';

export class NavigationHelperUtil {

    navigateToLogInPage() : any {
        browser.driver.manage().window().maximize();
        browser.driver.get('http://localhost:4200');
        browser.driver.sleep(5000);
    };

    navigateToDrawingsPage() {
        this.navigateToLogInPage();
        const loginPage = new LoginPage();
        loginPage.logIn('trimbleQA@gmail.com','Golden81!');
        const honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.clickDrawingsLink();        
    };
};