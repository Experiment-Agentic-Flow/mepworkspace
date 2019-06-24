import {ElementArrayFinder, ElementFinder} from 'protractor/built/element'; 
import {browser, by, element, $, $$, protractor} from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';



export class TakeoffSideMenuPage {



    startTakeoffButton = element(by.id('btnAddItem'));

    

    static timeout = 5000;



    public getTextFromStartTakeoffButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.startTakeoffButton);

        return this.startTakeoffButton.getText();

    };
    
    
}; // end TakeoffSideMenuPage