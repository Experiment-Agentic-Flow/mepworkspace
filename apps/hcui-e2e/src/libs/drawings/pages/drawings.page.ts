import{browser, element, by} from 'protractor';
//import { Driver } from 'protractor/node_modules/@types/selenium-webdriver/firefox';

export class DrawingsPage{
    
    getDrawingPageUrl() : any {
        return browser.getCurrentUrl();
    }
}