import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CloseoutIndirectLaborPage {   

    
    
    // Description    
    generalFormenDescription = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="description"]'));
    projectManagerDescription = element(by.css('[aria-rowindex="2"]')).element(by.css('[data-test-field="description"]'));
    estimatorDescription = element(by.css('[aria-rowindex="3"]')).element(by.css('[data-test-field="description"]'));
    
      
        
    static timeout = 5000;



    public returnGeneralFormenDescription(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.generalFormenDescription);

        return this.generalFormenDescription.getText();

    };

    public returnProjectManagerDescription(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.projectManagerDescription);

        return this.projectManagerDescription.getText();

    };

    public returnEstimatorDescription(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        return this.estimatorDescription.getText();

    };
 
}; // end CloseoutIndirectLaborPage