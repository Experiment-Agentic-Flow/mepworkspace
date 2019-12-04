import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/utils/browserWaitHelper.util';


 
export class LabourPage {
    
    projectTotalValue = element.all(by.css('.total-value')).last();
    totalLabourCostValue = element.all(by.css('.closeout-footer-value')).last();
    directLabourTotalCostValue = element.all(by.css('.labor-section-incomplete strong')).get(1);
    breakdownFactoringTotalCostValue = element.all(by.css('.labor-section-incomplete .col-2 strong')).get(3);
    IndirectLabourTotalCostValue = element.all(by.css('.labor-section-incomplete .col-2 strong')).get(5);
  
    
    async getProjectTotal(): Promise<string>{
        return await this.projectTotalValue.getText();
    }

    async getTotalLabourCost(): Promise<string>{
        return await this.totalLabourCostValue.getText();
    }

    async getDirectLabourTotalCost(): Promise<string>{
        return await this.directLabourTotalCostValue.getText();
    }

    async getBreakdownFactoringTotalCost(): Promise<string>{
        return await this.breakdownFactoringTotalCostValue.getText();
    }

    async getIndirectLabourTotalCost(): Promise<string>{
        return await this.IndirectLabourTotalCostValue.getText();
    }
 
}; 