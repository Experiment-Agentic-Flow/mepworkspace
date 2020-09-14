import { browser, by, element } from 'protractor/built';
import { CommonGridsPage } from '../../../../common/pages/common-grids.page';
import { formatNumber } from '@angular/common';
import { CloseoutPage } from '../../../pages/closeout.page';

export class IndirectLaborGridColumns {
    static Description = "description";
    static Hours = "hours";
    static Cost = "cost";
    static Total = "total";
}
export enum IndirectLaborUKGridColumns {
    Description = "description",
    Hours = "hours",
    Cost = "cost",
    Total = "total",
}
export enum IndirectLaborUSGridColumns {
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

    async addNewRow(...values): Promise<void> {
        switch (browser.params.login.region) {
          case 'UK':
            return super.addNewRow(values, [IndirectLaborGridColumns.Cost]);
          case 'US':
            return super.addNewRow(values, [IndirectLaborUSGridColumns.Fringe, IndirectLaborUSGridColumns.HourlyCost]);
        }
      }

    async calculateTotalIndirectLaborHours(): Promise<string> {
        let totalHours = 0;
        const noOfRows = await this.getNumberOfAllDataRows();

        for (let rowNumber = 1; rowNumber <= noOfRows; rowNumber++) {
            const rowHours = await this.getValueInGridCell(rowNumber, IndirectLaborGridColumns.Hours);
            totalHours = parseFloat(rowHours) + totalHours;
        }

        return formatNumber(totalHours, '' + browser.params.login.browserLocale, '1.3-3');
    }

    async calculateTotalIndirectLaborCost(totalColumn: string): Promise<string> {
        let totalLaborCost = 0;
        const noOfRows = await this.getNumberOfAllDataRows();

        for (let rowNumber = 0; rowNumber <= noOfRows - 1; rowNumber++) {
            const rowHours = await this.getValueInGridCell(rowNumber, totalColumn);
            totalLaborCost = parseFloat(rowHours.replace(',', '')) + totalLaborCost;
        }

        return formatNumber(totalLaborCost, '' + browser.params.login.browserLocale, '1.2-2');
    }

    async calculateTotalLaborHours(totalLaborHours: string, totalIndirectLaborHours: string): Promise<string> {
        const expectedTotalLaborHours = parseFloat(totalLaborHours.replace(',', '').replace(browser.params.login.currency, '')) + parseFloat(totalIndirectLaborHours.replace(',', '').replace(browser.params.login.currency, ''));
        return formatNumber(expectedTotalLaborHours, '' + browser.params.login.browserLocale, '1.3-3');
    }
}

export class CloseoutIndirectLaborPage {
    get grid(): IndirectLaborGrid {
        let rentalEquipmentGrid;
        if (browser.params.login.region === "UK") {
            rentalEquipmentGrid = new IndirectLaborGrid('gridIndirectLabor', IndirectLaborGridColumns, 'btnAddLabor', 'deleteIndirectLaborImage');
        }
        else {
            rentalEquipmentGrid = new IndirectLaborGrid('gridIndirectLabor', IndirectLaborUSGridColumns, 'btnAddLabor', 'deleteIndirectLaborImage');
        }
        return rentalEquipmentGrid;
    }

    totalLaborHours = element.all(by.css('.total-value')).last();
    projectTotal = element.all(by.css('.total-value')).last();
    totalIndirectLabourHours = element.all(by.css('.closeout-footer-value')).first();
    totalIndirectLabourCost = element.all(by.css('.closeout-footer-value')).last();
    laborButton = element(by.id('btnNext'));
    addIndirectLaborButton = element(by.id('btnAddLabor'));

    async getTotalLaborHours(): Promise<string> {
        const closeoutPage = new CloseoutPage();
    
        const totalLaborHours = await closeoutPage.getTotalLaborHours();
        return totalLaborHours;
      }
    
      async getProjectTotal(): Promise<string> {
        const closeoutPage = new CloseoutPage();
    
        const projectTotal = await closeoutPage.getProjectTotal();
        return projectTotal;
      }

    async getTotalIndirectLaborCost(): Promise<string> {
        return await this.totalIndirectLabourCost.getText();
    }

    async getTotalIndirectLaborHours(): Promise<string> {
        return await this.totalIndirectLabourHours.getText();
    }

    async calculateProjectTotal(totalCost: string, projectTotal: string): Promise<string> {
        const expectedProjectTotal = parseFloat(projectTotal.replace(',', '').replace(browser.params.login.currency, '')) + parseFloat(totalCost.replace(',', '').replace(browser.params.login.currency, ''));
        return formatNumber(expectedProjectTotal, '' + browser.params.login.browserLocale, '1.2-2');
    }
}; 