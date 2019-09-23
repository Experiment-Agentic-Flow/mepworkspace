
import * as console from 'console';
import { browser, by, element, protractor } from 'protractor/built'



export class BrowserWaitHelper {


    
    public async browserWaitUntilInvisibilityOf(timeout, elementName): Promise<any> {
        
        //let until = protractor.ExpectedConditions;
        //let until = await protractor.ExpectedConditions;
        const until = protractor.ExpectedConditions;
       
        //browser.wait(until.invisibilityOf(elementName), timeout, 'Element taking too long to appear in the DOM - invisibilityOf for element:' + elementName.locator().toString() + '!!!');
        await browser.wait(await until.invisibilityOf(elementName), timeout, 'Element taking too long to appear in the DOM - invisibilityOf for element:' + elementName.locator().toString() + '!!!');
        
    };

    public async browserWaitUntilVisibilityOf(timeout, elementName): Promise<any> {

        //let until = protractor.ExpectedConditions;
        //let until = await protractor.ExpectedConditions;
        const until = protractor.ExpectedConditions;

        //browser.wait(until.visibilityOf(elementName), timeout, 'Element taking too long to appear in the DOM - visibilityOf for element:' + elementName.locator().toString() + '!!!');
        await browser.wait(await until.visibilityOf(elementName), timeout, 'Element taking too long to appear in the DOM - visibilityOf for element:' + elementName.locator().toString() + '!!!');
        
    };

    public async browserWaitUntilPresenceOf(timeout, elementName): Promise<any> {

        //let until = protractor.ExpectedConditions;
        //let until = await protractor.ExpectedConditions;
        const until = protractor.ExpectedConditions;

        //browser.wait(until.presenceOf(elementName), timeout, 'Element taking too long to appear in the DOM - presenceOf for element:' + elementName.locator().toString() + '!!!');
        await browser.wait(await until.presenceOf(elementName), timeout, 'Element taking too long to appear in the DOM - presenceOf for element:' + elementName.locator().toString() + '!!!');
        
    };

    public async browserWaitForElementToBeClickable(timeout, elementName): Promise<any> {

        //let until = await protractor.ExpectedConditions;
        const until = protractor.ExpectedConditions;

        await browser.wait(await until.elementToBeClickable(elementName), timeout, 'Element taking too long to appear in the DOM - elementToBeClickable for element:' + elementName.locator().toString() + '!!!');
        
    };

}; // end BrowserWaitHelper