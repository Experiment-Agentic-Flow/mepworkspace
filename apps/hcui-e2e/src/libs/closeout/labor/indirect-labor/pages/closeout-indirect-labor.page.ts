import { browser, by, element } from 'protractor/built';
import { CommonGridsPage } from '../../../../common/pages/common-grids.page';
import { formatNumber } from '@angular/common';

export class GridColumns {
    static Description = "description";
    static Hours = "hours";
    static Cost = "cost";
    static Total = "total";
}
export enum UKGridColumns {
    Description = "description",
    Hours = "hours",
    Cost = "cost",
    Total = "total",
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

    async addNewRow(...values): Promise<void> {
        switch (browser.params.login.region) {
          case 'UK':
            return super.addNewRow(values, [GridColumns.Cost]);
          case 'US':
            return super.addNewRow(values, [USGridColumns.Fringe, USGridColumns.HourlyCost]);
        }
      }

    async calculateHourlyCost(rowNumber: number): Promise<string> {
        let hourlyCost = 0;

        const hours = await this.getValueInGridCell(rowNumber, GridColumns.Hours);
        const cost = await this.getValueInGridCell(rowNumber, GridColumns.Cost);
        const burden = await this.getValueInGridCell(rowNumber, USGridColumns.Burden);
        const fringe = await this.getValueInGridCell(rowNumber, USGridColumns.Fringe);

        const appliedBurden = formatNumber(((parseFloat(hours) * parseFloat(cost) * parseFloat(burden)) / 100) / parseFloat(hours), '' + browser.params.login.browserLocale, '1.2-2');

        hourlyCost = parseFloat(cost) + parseFloat(fringe) + parseFloat(appliedBurden);

        return formatNumber(hourlyCost, '' + browser.params.login.browserLocale, '1.2-2');
    }

    async calculateTotal(rowNumber: number): Promise<string> {
        let totalCost = 0;
        let hours;

        switch (browser.params.login.region) {
            case 'UK':
                hours = await this.getValueInGridCell(rowNumber, GridColumns.Hours);
                const cost = await this.getValueInGridCell(rowNumber, GridColumns.Cost);

                totalCost = parseFloat(hours) + parseFloat(cost);
                break;
            case 'US':
                hours = await this.getValueInGridCell(rowNumber, GridColumns.Hours);
                const hourlyCost = await this.getValueInGridCell(rowNumber, USGridColumns.HourlyCost)

                totalCost = parseFloat(hours) + parseFloat(hourlyCost);
                break;
        }
        return formatNumber(totalCost, '' + browser.params.login.browserLocale, '1.2-2');

    }

    async calculateTotalIndirectLaborHours(): Promise<string> {
        let totalHours = 0;
        const noOfRows = await this.getNumberOfAllDataRows();

        for (let rowNumber = 1; rowNumber <= noOfRows; rowNumber++) {
            const rowHours = await this.getValueInGridCell(rowNumber, GridColumns.Hours);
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

    async calculateProjectTotal(totalCost: string, projectTotal: string): Promise<string> {
        const expectedProjectTotal = parseFloat(projectTotal.replace(',', '').replace(browser.params.login.currency, '')) + parseFloat(totalCost.replace(',', '').replace(browser.params.login.currency, ''));
        return formatNumber(expectedProjectTotal, '' + browser.params.login.browserLocale, '1.2-2');
      }
}

export class CloseoutIndirectLaborPage {
    get grid(): IndirectLaborGrid {
        let rentalEquipmentGrid;
        if (browser.params.login.region === "UK") {
            rentalEquipmentGrid = new IndirectLaborGrid('gridIndirectLabor', GridColumns, 'btnAddLabor', 'deleteIndirectLaborImage');
        }
        else {
            rentalEquipmentGrid = new IndirectLaborGrid('gridIndirectLabor', USGridColumns, 'btnAddLabor', 'deleteIndirectLaborImage');
        }
        return rentalEquipmentGrid;
    }

    totalLaborHours = element.all(by.css('.total-value')).last();
    projectTotal = element.all(by.css('.total-value')).last();
    totalIndirectLabourHours = element.all(by.css('.closeout-footer-value')).first();
    totalIndirectLabourCost = element.all(by.css('.closeout-footer-value')).last();
    laborButton = element(by.id('btnNext'));

    async getProjectTotal(): Promise<string> {
        return await this.projectTotal.getText();
    }

    async getTotalIndirectLaborCost(): Promise<string> {
        return await this.totalIndirectLabourCost.getText();
    }

    async getTotalIndirectLaborHours(): Promise<string> {
        return await this.totalIndirectLabourHours.getText();
    }

    async getTotalLaborHours(): Promise<string> {
        return await this.totalLaborHours.getText();
    }
}; 