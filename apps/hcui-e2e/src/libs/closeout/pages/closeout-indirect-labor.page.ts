import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { CommonGridsPage } from '../../common/pages/common-grids.page';
export class GridColumns {
    static Description = "equipment";
    static Quantity = "quantity";
    static RateType = "rateType";
    static RentalRate = "rentalRate";
    static SubTotal = "initialTotal";
    static Markup = "markup";
    static Total = "adjustedTotal";
  }
  export enum UKGridColumns {
    Description = "equipment",
    Quantity = "quantity",
    RentalLength = "rentalLength",
    RateType = "rateType",
    RentalRate = "rentalRate",
    SubTotal = "initialTotal",
    Markup = "markup",
    Total = "adjustedTotal",
  }
  export enum USGridColumns {
    Description = "description",
    Hours = "hours",
    Cost = "cost",
    Burden = "burden",
    Fringe = "fringe",
    HourlyCost = "hourlyCost",
    Total = "total",
  }
  export class IndirectLaborGrid extends CommonGridsPage {
    constructor(gridId: string, columns: {}, addButtonId: string, deleteButtonId: string) {
      super(gridId, columns, addButtonId, deleteButtonId)
    }
  }
 
export class CloseoutIndirectLaborPage {  
    get grid(): IndirectLaborGrid {
        let rentalEquipmentGrid;
        if (browser.params.login.region === "UK") {
          rentalEquipmentGrid = new IndirectLaborGrid('gridIndirectLabor', UKGridColumns, 'btnAddLabor', 'deleteIndirectLaborImage');
        }
        else {
          rentalEquipmentGrid = new IndirectLaborGrid('gridIndirectLabor', USGridColumns, 'btnAddLabor', 'deleteIndirectLaborImage');
        }
        return rentalEquipmentGrid;
      } 
   
    // Buttons
    addIndirectLaborButton = element(by.id('btnAddLabor'));
    
    hoursHeader = element(by.css('[data-test-header="hours"]'));
    costHeader = element(by.css('[data-test-header="cost"]'));
    totalHeader = element(by.css('[data-test-header="total"]'));
    burdenTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Burden"]'));
    fringeTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Fringe"]'));
    hourlyCostTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Hourly Cost"]'));
    burdenTextBoxes = browser.element.all(by.css('[data-test-field="burden"]'));
    fringeTextBoxes = browser.element.all(by.css('[data-test-field="fringe"]'));
    hourlyCostTextBoxes = browser.element.all(by.css('[data-test-field="hourlyCost"]'));
    hoursTextBoxes = browser.element.all(by.css('[data-test-field="hours"]'));
    costTextBoxes = browser.element.all(by.css('[data-test-field="cost"]'));
    totalTextBoxes = browser.element.all(by.css('[data-test-field="total"]'));
    projectTotal = element.all(by.css('.total-value')).last();
    totalIndirectLabourCost = element.all(by.css('.closeout-footer-value')).last();
    totalLabourHoursTitle = browser.element.all(by.css('.total-title')).first();
    estimateTotalTitle = browser.element.all(by.css('.total-title')).last();
    totalIndirectLabourHoursFooterTitle = browser.element.all(by.css('.closeout-footer-title')).get(0);
    totalIndirectLabourCostFooterTitle = browser.element.all(by.css('.closeout-footer-title')).get(1);
    laborButton = element(by.id('btnNext'));

    async getCostHeader(): Promise<string>{
        return await this.costHeader.getText();
    }

    async getTotalHeader(): Promise<string>{
        return await this.totalHeader.getText();
    }

    async getProjectTotal(): Promise<string>{
        return await this.projectTotal.getText();
    }

    async getTotalIndirectLaborCost(): Promise<string>{
        return await this.totalIndirectLabourCost.getText();
    }

    async getTotalLabourHoursTitle(): Promise<string>{
        return await this.totalLabourHoursTitle.getText();
    }

    async getEstimateTotalTitle(): Promise<string>{
        return await this.estimateTotalTitle.getText();
    }

    async getLabourButtonText(): Promise<string>{
        return await this.laborButton.getText();
    }

    async getAddIndirectLabourButtonText(): Promise<string>{
        return await this.addIndirectLaborButton.getText();
    }

    async getTotalIndirectLabourHoursFooterTitle(): Promise<string>{
        return await this.totalIndirectLabourHoursFooterTitle.getText();
    }

    async getTotalIndirectLabourCostFooterTitle(): Promise<string>{
        return await this.totalIndirectLabourCostFooterTitle.getText();
    }

    async isHoursColumnTitleDisplayed(): Promise<boolean> {
        return this.hoursHeader.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    async isCostColumnTitleDisplayed(): Promise<boolean> {
        return this.costHeader.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isTotalColumnTitleDisplayed(): Promise<boolean> {
        return this.totalHeader.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isBurdenColumnTitleDisplayed(): Promise<boolean> {
        return this.burdenTitle.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    async isFringeColumnTitleDisplayed(): Promise<boolean> {
        return this.fringeTitle.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isHourlyCostColumnTitleDisplayed(): Promise<boolean> {
        return this.hourlyCostTitle.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isHoursColumnTextboxesDisplayed(): Promise<number> {
        return this.hoursTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isCostColumnTextboxesDisplayed(): Promise<number> {
        return this.costTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isTotalColumnTextboxesDisplayed(): Promise<number> {
        return this.totalTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isBurdenColumnTextboxesDisplayed(): Promise<number> {
        return this.burdenTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isFringeColumnTextboxesDisplayed(): Promise<number> {
        return this.fringeTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isHourlyCostColumnTextboxesDisplayed(): Promise<number> {
        return this.hourlyCostTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }
}; 