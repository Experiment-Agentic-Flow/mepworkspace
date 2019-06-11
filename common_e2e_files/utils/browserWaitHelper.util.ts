
import * as console from 'console';
import { browser, by, element, protractor } from 'protractor/built'



export class BrowserWaitHelper {


    
    public browserWaitUntilInvisibilityOf(timeout, elementName): any {

        let until = protractor.ExpectedConditions;

        browser.wait(until.invisibilityOf(elementName), timeout, 'Element taking too long to appear in the DOM - invisibilityOf');

    };

    public browserWaitUntilVisibilityOf(timeout, elementName): any {

        let until = protractor.ExpectedConditions;

        browser.wait(until.visibilityOf(elementName), timeout, 'Element taking too long to appear in the DOM - visibilityOf');

    };

    public browserWaitUntilPresenceOf(timeout, elementName): any {

        let until = protractor.ExpectedConditions;

        browser.wait(until.presenceOf(elementName), timeout, 'Element taking too long to appear in the DOM - presenceOf');

    };

};