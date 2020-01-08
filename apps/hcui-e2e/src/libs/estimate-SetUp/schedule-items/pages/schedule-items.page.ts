import { browser, by } from "protractor";

export class ScheduleItemsPage {
  scheduleItemsGrid = browser.element(by.id('scheduleItemsGrid'));
  scheduleItemsTable = this.scheduleItemsGrid.element(by.css('div[class^="dx-datagrid-rowsview "]')).element(by.css('table[class^="dx-datagrid-table "]')).element(by.tagName('tbody'));
  allDataRows = this.scheduleItemsTable.all(by.css('tr[class^="dx-row dx-data-row "]'));
}