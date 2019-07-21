import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CloseoutBreakdownFactoringPage {   

    
    
    // text    
    definingBreakdownsText = element(by.css('[class="breakdown-header"]'));
    

        
    static timeout = 5000;



    public returnDefiningBreakdownsText(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.definingBreakdownsText);

        return this.definingBreakdownsText.getText();

    };
 
}; // end CloseoutBreakdownFactoringPage