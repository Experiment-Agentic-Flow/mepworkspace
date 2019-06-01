import {ElementArrayFinder, ElementFinder} from 'protractor/built/element'; 
import {browser, by, element, $, $$, protractor} from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';



export class HeaderPage {



    estimateName = element(by.css('[data-test="selected-estimate-name"]'));
    userAvatar = element(by.id('userAvatar'));
    user = element(by.id('user'));
    customer = element(by.id('customer'));

    

    static timeout = 5000;



    public getEstimateName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.estimateName);

        return this.estimateName.getText();

    };

    public clickUserAvatar(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.userAvatar);

        this.userAvatar.click();

    };

    public getUser(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.user);

        return this.user.getText();
    };

    public getCustomer(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.customer);

        return this.customer.getText();

    };
    
}; // end HeaderPage